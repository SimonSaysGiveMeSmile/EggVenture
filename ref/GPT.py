import carla
import numpy as np
import pygame
import openai
import json
import threading
import time
from queue import Queue
import pyttsx3
import speech_recognition as sr  # Import the speech recognition library
import sounddevice as sd


class GPTDriver:
    def __init__(self, client_connection=2000):
        # Initialize CARLA client
        self.client = carla.Client("localhost", client_connection)
        self.client.set_timeout(10.0)
        self.world = self.client.get_world()
        
        # Set simulation speed
        settings = self.world.get_settings()
        settings.synchronous_mode = True
        settings.fixed_delta_seconds = 0.05  # 20 FPS
        self.world.apply_settings(settings)
        
        # Initialize components
        self.vehicle = None
        self.camera = None
        self.display = None
        self.image_queue = Queue()
        self.image_array = None
        self.clock = pygame.time.Clock()
        
        # Status tracking
        self.current_command = "No command"
        self.command_timestamp = time.time()
        self.current_speed = 0
        self.confirmation_message = ""
        
        # Initialize Traffic Manager
        self.traffic_manager = self.client.get_trafficmanager(8000)
        self.traffic_manager.set_synchronous_mode(True)
        self.traffic_manager.set_random_device_seed(42)
        
        # Initialize OpenAI client
        self.gpt_client = openai.Client(api_key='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')

        # Initialize TTS engine
        self.tts_engine = pyttsx3.init()
        self._set_female_voice()

        # Initialize speech recognizer
        self.recognizer = sr.Recognizer()

    def _set_female_voice(self):
        """Set the TTS engine to use a female voice if available and adjust pitch"""
        voices = self.tts_engine.getProperty('voices')
        female_voice_found = False

        # Adjust speech rate to mimic a higher pitch
        self.tts_engine.setProperty('rate', 200)
        self.tts_engine.setProperty('volume', 1.0)
        self.tts_engine.setProperty('voice', voices[1].id)

    def setup(self):
        try:
            # Get spawn points
            spawn_points = self.world.get_map().get_spawn_points()
            if not spawn_points:
                print("No spawn points found!")
                return False

            # Spawn the vehicle
            blueprint_library = self.world.get_blueprint_library()
            vehicle_bp = blueprint_library.filter("vehicle.mercedes.coupe_2020")[0]
            
            spawn_point = spawn_points[0]
            spawn_point.location.z += 0.5
            self.vehicle = self.world.spawn_actor(vehicle_bp, spawn_point)
            
            time.sleep(0.5)
            
            # Set up the camera
            self.setup_camera()
            
            # Enable autopilot
            self.vehicle.set_autopilot(True, 8000)
            
            # Initialize default traffic manager settings
            self.apply_default_tm_settings()

            # Spawn some AI-controlled vehicles
            for i in range(10):  # Spawn 20 vehicles
                # Get a random blueprint for variety
                vehicle_bp = np.random.choice(blueprint_library.filter('vehicle.*.*'))
                
                # Try to spawn at random spawn points
                spawn_point = np.random.choice(spawn_points)
                try:
                    npc = self.world.spawn_actor(vehicle_bp, spawn_point)
                    # Enable autopilot with our traffic manager
                    npc.set_autopilot(True, 8000)
                    # Apply random color
                    if vehicle_bp.has_attribute('color'):
                        color = np.random.choice(vehicle_bp.get_attribute('color').recommended_values)
                        npc.set_attribute('color', color)
                except:
                    # Skip if spawn fails (e.g. if spawn point is occupied)
                    continue
            
            print("Setup completed successfully")
            return True
            
        except Exception as e:
            print(f"Setup error: {e}")
            return False

    def setup_camera(self):
        try:
            camera_bp = self.world.get_blueprint_library().find('sensor.camera.rgb')
            camera_bp.set_attribute('image_size_x', '2000')
            camera_bp.set_attribute('image_size_y', '1000')
            camera_bp.set_attribute('fov', '120')
            
            camera_transform = carla.Transform(
                carla.Location(x=0, y=-0.4, z=1.2),
                carla.Rotation(pitch=-5)
            )
            
            self.camera = self.world.spawn_actor(
                camera_bp,
                camera_transform,
                attach_to=self.vehicle
            )
            
            self.camera.listen(self._process_image)
            print("Camera setup completed successfully")
            
        except Exception as e:
            print(f"Camera setup failed: {e}")
            raise

    def _process_image(self, image):
        try:
            array = np.frombuffer(image.raw_data, dtype=np.uint8)
            array = array.reshape((1000, 2000, 4))
            array = array[:, :, :3]
            array = array[:, :, ::-1]
            self.image_array = array.copy()
        except Exception as e:
            print(f"Error processing image: {e}")

    def _update_display(self):
        if hasattr(self, 'image_array') and self.image_array is not None:
            try:
                # Define the vertical offset
                vertical_offset = 50  # Adjust this value to shift the display down

                # Ensure the display surface matches the camera resolution
                surface = pygame.surfarray.make_surface(self.image_array.swapaxes(0, 1))
                self.display.fill((0, 0, 0))
                self.display.blit(surface, (0, vertical_offset))  # Apply the vertical offset
                
                # Create an overlay for text
                overlay_height = 100
                overlay_width = self.display.get_width()
                overlay = pygame.Surface((overlay_width, overlay_height))
                overlay.fill((0, 0, 0))
                overlay.set_alpha(128)
                self.display.blit(overlay, (0, vertical_offset))  # Position overlay with the same offset
                
                # Display speed and command information
                velocity = self.vehicle.get_velocity()
                speed_kmh = 3.6 * np.sqrt(velocity.x**2 + velocity.y**2 + velocity.z**2)
                self.current_speed = speed_kmh
                
                text_color = (255, 255, 255)
                
                # Render and center the speed text
                speed_text = self.font.render(f"Current Speed: {self.current_speed:.1f} km/h", True, text_color)
                speed_text_rect = speed_text.get_rect(center=(overlay_width // 2, vertical_offset + 10))
                self.display.blit(speed_text, speed_text_rect)
                
                # Render and center the command text
                if time.time() - self.command_timestamp < 5.0:
                    command_color = (0, 255, 0)
                else:
                    command_color = (128, 128, 128)
                    
                command_text = self.font.render(f"Last Command: {self.current_command}", True, command_color)
                command_text_rect = command_text.get_rect(center=(overlay_width // 2, vertical_offset + 40))
                self.display.blit(command_text, command_text_rect)
                
                # Render and center the confirmation message
                if self.confirmation_message:
                    confirmation_text = self.font.render(self.confirmation_message, True, text_color)
                    confirmation_text_rect = confirmation_text.get_rect(center=(overlay_width // 2, vertical_offset + 70))
                    self.display.blit(confirmation_text, confirmation_text_rect)
                
                pygame.display.flip()
                
            except Exception as e:
                print(f"Error updating display: {e}")

    def _handle_voice_input(self):
        while True:
            try:
                # Record audio using sounddevice
                duration = 3  # seconds
                fs = 44100  # Sample rate
                print("Please say something...")
                audio_data = sd.rec(int(duration * fs), samplerate=fs, channels=1, dtype='int16')
                sd.wait()  # Wait until recording is finished

                # Convert the audio data to an AudioData instance
                audio = sr.AudioData(audio_data.tobytes(), fs, 2)

                try:
                    # Recognize the speech in the audio
                    command = self.recognizer.recognize_google(audio)
                    print(f"You said: {command}")
                    self.process_command(command)
                except sr.UnknownValueError:
                    print("Sorry, I could not understand the audio.")
                except sr.RequestError as e:
                    print(f"Could not request results; {e}")
            except Exception as e:
                print(f"Error handling voice input: {e}")

    def process_command(self, command):
        """Process user command through GPT with display updates"""
        try:
            self.current_command = command
            self.command_timestamp = time.time()
            
            # Retrieve current traffic manager settings
            current_speed = self.current_speed
            
            # Include current settings in the prompt
            messages = [
                {"role": "system", "content": f"""You are a CARLA traffic management AI. 
                The current vehicle settings are:
                - Current speed: {current_speed:.1f} km/h
                
                Generate specific traffic manager parameters based on user commands.
                Note that lane changes, traffic light/sign ignoring, and pedestrian/vehicle ignoring
                are temporary actions that will reset after 5 seconds.
                Speed changes are persistent until changed again.
                
                Return a JSON object with:
                1. "parameters": containing the traffic management parameters
                2. "explanation": a brief explanation of what these settings will do
                3. "duration": indicate which parameters are temporary
                
                Possible parameters:
                [Persistent parameters]
                - desired_speed: float (km/h)
                - distance_to_leading_vehicle: float (meters)
                
                [Temporary parameters - reset after 5 seconds]
                - random_left_lanechange_percentage: float (0-100)
                - random_right_lanechange_percentage: float (0-100)
                - ignore_lights_percentage: float (0-100)
                - ignore_signs_percentage: float (0-100)
                - ignore_vehicles_percentage: float (0-100)
                - ignore_walkers_percentage: float (0-100)
                - vehicle_lane_offset: float"""},
                {"role": "user", "content": command}
            ]

            response = self.gpt_client.chat.completions.create(
                model="gpt-4o",
                messages=messages
            )

            response_content = response.choices[0].message.content.strip()
            
            if response_content.startswith("```json") and response_content.endswith("```"):
                response_content = response_content[7:-3].strip()
            
            try:
                response_data = json.loads(response_content)
                
                print("\n" + "="*50)
                print("Command Confirmation:")
                print(f"User Command: '{command}'")
                print("\nInterpreted Action:")
                print(response_data.get("explanation", "No explanation provided"))
                print("\nApplying Parameters:")
                
                self.apply_tm_parameters(response_data.get("parameters", {}))
                
                # Generate and store a confirmation message
                self.confirmation_message = self.generate_confirmation_message(response_data.get("parameters", {}))
                print(f"Stored Confirmation Message: {self.confirmation_message}")
                
                # Speak the confirmation message
                self.tts_engine.say(self.confirmation_message)
                self.tts_engine.runAndWait()
                
            except json.JSONDecodeError:
                print("\nError: Could not parse GPT response")
                print("Raw response:", response_content)

        except Exception as e:
            print(f"\nError processing command: {e}")

    def generate_confirmation_message(self, params):
        """Generate a user-friendly confirmation message based on applied parameters"""
        messages = []
        
        if "desired_speed" in params:
            speed = params["desired_speed"]
            messages.append(f"Okay, I have set the speed to {speed} km/h.")
        
        if "random_left_lanechange_percentage" in params:
            messages.append("Sure, I will change lanes to the left.")
        
        if "random_right_lanechange_percentage" in params:
            messages.append("Sure, I will change lanes to the right.")
        
        if "ignore_lights_percentage" in params:
            messages.append("I will ignore traffic lights temporarily.")
        
        if not messages:
            messages.append("Sorry, it is not safe to do so here, let us try later.")
        
        confirmation_message = " ".join(messages)
        print(f"Generated Confirmation Message: {confirmation_message}")
        return confirmation_message

    def apply_tm_parameters(self, params):
        """Apply traffic manager parameters with automatic reset for temporary ones"""
        tm = self.traffic_manager
        
        try:
            # Handle direct speed setting
            if "desired_speed" in params:
                speed = params["desired_speed"]
                tm.set_desired_speed(self.vehicle, speed)
                print(f"- Set desired speed to {speed} km/h (persistent)")
                
            if "distance_to_leading_vehicle" in params:
                value = params["distance_to_leading_vehicle"]
                tm.distance_to_leading_vehicle(self.vehicle, value)
                print(f"- Set following distance to {value}m (persistent)")
                
            # Handle temporary parameters
            temporary_params = {
                "random_left_lanechange_percentage": "left lane change",
                "random_right_lanechange_percentage": "right lane change",
                "ignore_lights_percentage": "traffic light ignoring",
                "ignore_signs_percentage": "traffic sign ignoring",
                "ignore_vehicles_percentage": "vehicle ignoring",
                "ignore_walkers_percentage": "pedestrian ignoring",
                "vehicle_lane_offset": "lane offset"
            }
            
            for param, description in temporary_params.items():
                if param in params:
                    value = params[param]
                    getattr(tm, param)(self.vehicle, value)
                    print(f"- Set {description} to {value} (temporary - 5 seconds)")
                    
                    threading.Timer(5.0, self._reset_specific_parameter, args=[param]).start()
            
            print("\nParameters applied successfully")
            
        except Exception as e:
            print(f"\nError applying parameters: {e}")
            print(f"Failed parameter set: {params}")

    def _reset_specific_parameter(self, param):
        try:
            tm = self.traffic_manager
            if hasattr(tm, param):
                getattr(tm, param)(self.vehicle, 0)
                print(f"\nReset temporary parameter: {param}")
                
                self.current_command = f"{self.current_command} (Reset: {param})"
                self.command_timestamp = time.time()
                
        except Exception as e:
            print(f"Error resetting parameter {param}: {e}")

    def apply_default_tm_settings(self):
        tm = self.traffic_manager
        tm.auto_lane_change(self.vehicle, True)
        tm.distance_to_leading_vehicle(self.vehicle, 5.0)
        self._reset_temporary_parameters()
        
        tm.set_global_distance_to_leading_vehicle(4.0)
        vehicle_physics = self.vehicle.get_physics_control()
        vehicle_physics.steering_curve = [
            carla.Vector2D(0, 0.7),
            carla.Vector2D(20, 0.5),
            carla.Vector2D(40, 0.3),
            carla.Vector2D(120, 0.1)
        ]
        self.vehicle.apply_physics_control(vehicle_physics)

    def _reset_temporary_parameters(self):
        tm = self.traffic_manager
        tm.random_left_lanechange_percentage(self.vehicle, 0)
        tm.random_right_lanechange_percentage(self.vehicle, 0)
        tm.ignore_lights_percentage(self.vehicle, 0)
        tm.ignore_signs_percentage(self.vehicle, 0)
        tm.ignore_vehicles_percentage(self.vehicle, 0)
        tm.ignore_walkers_percentage(self.vehicle, 0)
        tm.vehicle_lane_offset(self.vehicle, 0)

    def run(self):
        if not self.setup():
            return

        running = True
        
        pygame.init()
        self.display = pygame.display.set_mode((2000, 1000))
        pygame.display.set_caption("CARLA GPT Driver View")
        self.font = pygame.font.Font(None, 52)
        
        print("\n" + "="*50)
        print("CARLA GPT Driver Control System")
        print("="*50)
        print("Controls:")
        print("- Speak directly into the microphone")
        print("- Say 'quit' to exit")
        print("\nExample commands:")
        print("- 'Drive aggressively'")
        print("- 'Drive safely in heavy traffic'")
        print("- 'Navigate through intersection carefully'")
        print("="*50 + "\n")
        
        threading.Thread(target=self._handle_voice_input, daemon=True).start()
        
        while running:
            self.world.tick()
            
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                elif event.type == pygame.KEYDOWN:
                    if event.key == pygame.K_ESCAPE:
                        running = False
            
            self._update_display()
            self.clock.tick(20)

        self.cleanup()

    def cleanup(self):
        print("\nCleaning up...")
        if self.camera:
            self.camera.stop()
            self.camera.destroy()
        if self.vehicle:
            self.vehicle.destroy()
        pygame.quit()
        
        settings = self.world.get_settings()
        settings.synchronous_mode = False
        self.world.apply_settings(settings)

if __name__ == "__main__":
    try:
        driver = GPTDriver()
        driver.run()
    except KeyboardInterrupt:
        print('\nCancelled by user. Bye!')
    finally:
        if 'driver' in locals():
            driver.cleanup()