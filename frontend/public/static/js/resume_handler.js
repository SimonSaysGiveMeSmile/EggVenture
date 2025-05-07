/**
 * JobHatch Resume Handler Module
 * Manages all resume and cover letter related interactions with the backend
 */

document.addEventListener('DOMContentLoaded', function() {
    // Cache important DOM elements
    const resumeFileInput = document.getElementById('resumeFileInput');
    const resumeParserSection = document.getElementById('resumeParserSection');
    const parsedResumeContainer = document.getElementById('parsedResumeContainer');
    const parsedExperiencesList = document.getElementById('parsedExperiencesList');
    const parserProgressBar = document.getElementById('parserProgressBar');
    const parserStatusText = document.getElementById('parserStatusText');
    const resumeEditorSection = document.getElementById('resumeEditorSection');
    const experiencesList = document.getElementById('experiencesList');
    const educationList = document.getElementById('educationList');
    const skillsList = document.getElementById('skillsList');
    const noResumesState = document.getElementById('noResumesState');
    const resumesList = document.getElementById('resumesList');
    
    // Cover letter elements
    const coverLetterFileInput = document.getElementById('coverLetterFileInput');
    const coverLetterEditor = document.getElementById('coverLetterEditor');
    const noCoverLettersState = document.getElementById('noCoverLettersState');
    const coverLettersList = document.getElementById('coverLettersList');
    
    // Bind events for resume and cover letter file uploads
    if (resumeFileInput) {
        resumeFileInput.addEventListener('change', handleResumeUpload);
    }
    
    if (coverLetterFileInput) {
        coverLetterFileInput.addEventListener('change', handleCoverLetterUpload);
    }
    
    // Add click handlers to buttons that will appear
    document.addEventListener('click', function(event) {
        // Check if the clicked element has a specific class or ID
        if (event.target.matches('#improveResumeBtn')) {
            handleImproveResume();
        } else if (event.target.matches('#downloadImprovedResumeBtn')) {
            handleDownloadImprovedResume(event.target.dataset.filename);
        } else if (event.target.matches('#improveCoverLetterBtn')) {
            handleImproveCoverLetter();
        } else if (event.target.matches('#downloadImprovedCoverLetterBtn')) {
            handleDownloadImprovedCoverLetter(event.target.dataset.filename);
        }
    });
    
    // Load experiences on page load
    loadExperiences();
    
    /**
     * Handle resume file upload
     * @param {Event} event - The change event from file input
     */
    async function handleResumeUpload(event) {
        try {
            if (!event.target.files || !event.target.files[0]) {
                return;
            }
            
            const file = event.target.files[0];
            
            // Show parsing UI
            if (resumeParserSection) {
                resumeParserSection.style.display = 'block';
            }
            
            if (parsedResumeContainer) {
                parsedResumeContainer.style.display = 'none';
            }
            
            // Show progress indicator
            let progress = 0;
            const interval = setInterval(function() {
                progress += 5;
                if (parserProgressBar) {
                    parserProgressBar.style.width = progress + '%';
                }
                
                if (progress >= 100) {
                    clearInterval(interval);
                }
            }, 150);
            
            if (parserStatusText) {
                parserStatusText.textContent = 'Uploading and processing your resume...';
            }
            
            // Send to backend for parsing
            const response = await window.JobHatch.resumeService.uploadResume(file);
            
            // Update UI with response
            if (parserStatusText) {
                parserStatusText.textContent = 'Resume parsed successfully!';
            }
            
            if (parsedResumeContainer) {
                parsedResumeContainer.style.display = 'block';
            }
            
            // Display parsed experiences
            displayParsedExperiences(response.experiences, response.added_experiences);
            
            // Show a toast notification
            showToast('Resume uploaded and parsed successfully!', 'success');
            
        } catch (error) {
            console.error('Error handling resume upload:', error);
            
            if (parserStatusText) {
                parserStatusText.textContent = 'Error parsing resume. Please try again.';
            }
            
            showToast('Error parsing resume. Please try a different file.', 'error');
        }
    }
    
    /**
     * Handle cover letter file upload
     * @param {Event} event - The change event from file input
     */
    async function handleCoverLetterUpload(event) {
        try {
            if (!event.target.files || !event.target.files[0]) {
                return;
            }
            
            const file = event.target.files[0];
            
            // Show loading indicator
            showToast('Uploading and parsing cover letter...', 'info');
            
            // Send to backend for parsing
            const response = await window.JobHatch.resumeService.uploadCoverLetter(file);
            
            // Open cover letter editor with parsed content
            if (coverLetterEditor) {
                coverLetterEditor.style.display = 'block';
                
                // Populate the cover letter form with parsed content
                const contentField = document.getElementById('coverLetterBody');
                if (contentField) {
                    contentField.value = response.content;
                }
            }
            
            // Show success toast
            showToast('Cover letter uploaded and parsed successfully!', 'success');
            
        } catch (error) {
            console.error('Error handling cover letter upload:', error);
            showToast('Error parsing cover letter. Please try a different file.', 'error');
        }
    }
    
    /**
     * Display parsed experiences in the UI
     * @param {Array} experiences - All user experiences
     * @param {Array} newExperiences - Newly added experiences
     */
    function displayParsedExperiences(experiences, newExperiences = []) {
        if (!parsedExperiencesList) return;
        
        parsedExperiencesList.innerHTML = '';
        
        // First check if we have experiences
        if (!experiences || experiences.length === 0) {
            parsedExperiencesList.innerHTML = '<p>No experiences found in your resume. Please try a different file.</p>';
            return;
        }
        
        // Map of experience IDs that are new
        const newExpIds = new Set();
        newExperiences.forEach(exp => newExpIds.add(exp.id));
        
        // Create a work experience section
        const experiencesSection = document.createElement('div');
        experiencesSection.className = 'parsed-section';
        
        const sectionTitle = document.createElement('h3');
        sectionTitle.textContent = 'Work Experience';
        experiencesSection.appendChild(sectionTitle);
        
        // Add each experience
        experiences.forEach(exp => {
            const expItem = document.createElement('div');
            expItem.className = 'parsed-item';
            
            // Add a "new" badge if this is a newly added experience
            const isNew = newExpIds.has(exp.id);
            
            expItem.innerHTML = `
                <div class="parsed-item-header">
                    <h4>${exp.title} at ${exp.company} ${isNew ? '<span class="badge badge-success">New</span>' : ''}</h4>
                    <span class="parsed-item-date">${exp.startDate} - ${exp.endDate}</span>
                </div>
                <p>${exp.description}</p>
            `;
            
            experiencesSection.appendChild(expItem);
        });
        
        parsedExperiencesList.appendChild(experiencesSection);
        
        // Add an "Improve Resume" button
        const improveBtn = document.createElement('div');
        improveBtn.className = 'parser-actions';
        improveBtn.innerHTML = `
            <button class="btn btn-primary" id="improveResumeBtn">
                <i class="fas fa-magic"></i> Improve Resume with AI
            </button>
        `;
        
        parsedExperiencesList.appendChild(improveBtn);
    }
    
    /**
     * Handle the "Improve Resume" button click
     */
    async function handleImproveResume() {
        try {
            // Show loading toast
            showToast('Generating an improved resume with AI...', 'info');
            
            // Send request to backend
            const response = await window.JobHatch.resumeService.generateImprovedResume();
            
            // Display success and show download button
            if (parsedExperiencesList) {
                // Add suggestions section
                const suggestionsSection = document.createElement('div');
                suggestionsSection.className = 'parsed-section';
                
                const suggestionTitle = document.createElement('h3');
                suggestionTitle.textContent = 'AI Suggestions';
                suggestionsSection.appendChild(suggestionTitle);
                
                // Add each suggestion
                if (response.suggestions && response.suggestions.length > 0) {
                    response.suggestions.forEach(suggestion => {
                        const suggestionItem = document.createElement('div');
                        suggestionItem.className = 'parsed-item';
                        suggestionItem.innerHTML = `
                            <div class="parsed-item-header">
                                <h4>${suggestion.title}</h4>
                            </div>
                            <p>${suggestion.description}</p>
                        `;
                        suggestionsSection.appendChild(suggestionItem);
                    });
                } else {
                    const noSuggestions = document.createElement('p');
                    noSuggestions.textContent = 'No suggestions available.';
                    suggestionsSection.appendChild(noSuggestions);
                }
                
                // Add download button
                const downloadBtn = document.createElement('div');
                downloadBtn.className = 'parser-actions';
                downloadBtn.innerHTML = `
                    <button class="btn btn-success" id="downloadImprovedResumeBtn" data-filename="${response.filename}">
                        <i class="fas fa-download"></i> Download Improved Resume
                    </button>
                `;
                
                // Replace "Improve Resume" button with suggestions and download
                parsedExperiencesList.innerHTML = '';
                parsedExperiencesList.appendChild(suggestionsSection);
                parsedExperiencesList.appendChild(downloadBtn);
                
                // Add improved resume to the list
                addResumeToList({
                    name: 'AI Improved Resume',
                    title: 'Enhanced with GPT',
                    date: new Date().toLocaleDateString(),
                    filename: response.filename
                });
            }
            
            showToast('Resume improved successfully!', 'success');
            
        } catch (error) {
            console.error('Error improving resume:', error);
            showToast('Error improving resume. Please try again.', 'error');
        }
    }
    
    /**
     * Handle the "Download Improved Resume" button click
     * @param {string} filename - The filename to download
     */
    function handleDownloadImprovedResume(filename) {
        if (!filename) return;
        
        const downloadUrl = window.JobHatch.resumeService.getResumeDownloadUrl(filename);
        
        // Create a temporary link and trigger download
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.target = '_blank';
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    /**
     * Handle improving a cover letter
     */
    async function handleImproveCoverLetter() {
        try {
            // Get form data
            const company = document.getElementById('coverLetterCompany')?.value || '';
            const position = document.getElementById('coverLetterTitle')?.value || '';
            const content = document.getElementById('coverLetterBody')?.value || '';
            
            if (!content) {
                showToast('Please enter cover letter content.', 'error');
                return;
            }
            
            // Show loading toast
            showToast('Generating an improved cover letter with AI...', 'info');
            
            // Send request to backend
            const response = await window.JobHatch.resumeService.generateImprovedCoverLetter({
                company,
                position
            }, content);
            
            // Update editor with improved content
            const contentField = document.getElementById('coverLetterBody');
            if (contentField) {
                contentField.value = response.content;
            }
            
            // Add download button
            const saveBtnContainer = document.querySelector('.editor-actions');
            
            if (saveBtnContainer) {
                const downloadBtn = document.createElement('button');
                downloadBtn.className = 'btn btn-success';
                downloadBtn.id = 'downloadImprovedCoverLetterBtn';
                downloadBtn.dataset.filename = response.filename;
                downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download Improved';
                
                saveBtnContainer.appendChild(downloadBtn);
            }
            
            // Add to cover letter list
            addCoverLetterToList({
                title: position || 'AI Improved Cover Letter',
                company: company || 'Enhanced with GPT',
                date: new Date().toISOString(),
                filename: response.filename
            });
            
            showToast('Cover letter improved successfully!', 'success');
            
        } catch (error) {
            console.error('Error improving cover letter:', error);
            showToast('Error improving cover letter. Please try again.', 'error');
        }
    }
    
    /**
     * Handle downloading an improved cover letter
     * @param {string} filename - The filename to download
     */
    function handleDownloadImprovedCoverLetter(filename) {
        if (!filename) return;
        
        const downloadUrl = window.JobHatch.resumeService.getCoverLetterDownloadUrl(filename);
        
        // Create a temporary link and trigger download
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.target = '_blank';
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    /**
     * Load user experiences from the backend
     */
    async function loadExperiences() {
        try {
            const response = await window.JobHatch.resumeService.getExperiences();
            
            // If user has experiences, update UI accordingly
            if (response.experiences && response.experiences.length > 0) {
                // If resume list exists, add the experiences as a resume
                if (noResumesState && resumesList) {
                    noResumesState.style.display = 'none';
                    resumesList.style.display = 'block';
                    
                    // Add a resume entry
                    addResumeToList({
                        name: 'My Resume',
                        title: 'Latest Experiences',
                        date: new Date().toLocaleDateString()
                    });
                }
            }
        } catch (error) {
            console.error('Error loading experiences:', error);
        }
    }
    
    /**
     * Add a resume to the list
     * @param {Object} resumeData - Resume data object
     */
    function addResumeToList(resumeData) {
        // Hide empty state
        if (noResumesState) {
            noResumesState.style.display = 'none';
        }
        
        // Show resume list
        if (resumesList) {
            resumesList.style.display = 'block';
            
            // Create a unique ID for the resume
            const resumeId = 'resume_' + Date.now();
            
            // Create resume item
            const resumeItem = document.createElement('div');
            resumeItem.className = 'resume-item';
            resumeItem.dataset.id = resumeId;
            
            // Add download button if filename is provided
            let downloadBtnHtml = '';
            if (resumeData.filename) {
                downloadBtnHtml = `
                    <button class="btn btn-sm btn-outline download-resume-btn" data-filename="${resumeData.filename}">
                        <i class="fas fa-download"></i> Download
                    </button>
                `;
            }
            
            resumeItem.innerHTML = `
                <div class="resume-item-icon">
                    <i class="fas fa-file-alt"></i>
                </div>
                <div class="resume-item-info">
                    <h3>${resumeData.name}</h3>
                    <p>${resumeData.title}</p>
                    <span class="resume-date">Created on ${resumeData.date}</span>
                </div>
                <div class="resume-item-actions">
                    <button class="btn btn-sm btn-outline edit-resume-btn">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-primary view-resume-btn">
                        <i class="fas fa-eye"></i> View
                    </button>
                    ${downloadBtnHtml}
                </div>
            `;
            
            // Add event listeners
            const editBtn = resumeItem.querySelector('.edit-resume-btn');
            if (editBtn) {
                editBtn.addEventListener('click', function() {
                    if (resumeEditorSection) {
                        resumeEditorSection.style.display = 'block';
                    }
                });
            }
            
            const viewBtn = resumeItem.querySelector('.view-resume-btn');
            if (viewBtn) {
                viewBtn.addEventListener('click', function() {
                    // In a real app, this would open a preview
                    alert('Resume preview would open here');
                });
            }
            
            const downloadBtn = resumeItem.querySelector('.download-resume-btn');
            if (downloadBtn) {
                downloadBtn.addEventListener('click', function() {
                    handleDownloadImprovedResume(resumeData.filename);
                });
            }
            
            // Add to list
            resumesList.appendChild(resumeItem);
        }
    }
    
    /**
     * Add a cover letter to the list
     * @param {Object} coverLetterData - Cover letter data object
     */
    function addCoverLetterToList(coverLetterData) {
        // Hide empty state
        if (noCoverLettersState) {
            noCoverLettersState.style.display = 'none';
        }
        
        // Show cover letters list
        if (coverLettersList) {
            coverLettersList.style.display = 'block';
            
            // Create a unique ID for the cover letter
            const coverLetterId = 'coverletter_' + Date.now();
            
            // Create cover letter item
            const coverLetterItem = document.createElement('div');
            coverLetterItem.className = 'cover-letter-item';
            coverLetterItem.dataset.id = coverLetterId;
            
            const date = new Date(coverLetterData.date);
            const formattedDate = date.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            });
            
            // Add download button if filename is provided
            let downloadBtnHtml = '';
            if (coverLetterData.filename) {
                downloadBtnHtml = `
                    <button class="btn btn-sm btn-outline download-cover-letter-btn" data-filename="${coverLetterData.filename}">
                        <i class="fas fa-download"></i>
                    </button>
                `;
            }
            
            coverLetterItem.innerHTML = `
                <div class="cover-letter-item-icon">
                    <i class="fas fa-envelope-open-text"></i>
                </div>
                <div class="cover-letter-item-info">
                    <h3>${coverLetterData.title}</h3>
                    <p>${coverLetterData.company}</p>
                    <span class="cover-letter-date">
                        <i class="fas fa-calendar-alt"></i> Created on ${formattedDate}
                    </span>
                </div>
                <div class="cover-letter-item-actions">
                    <button class="btn btn-sm btn-outline edit-cover-letter-btn">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-sm btn-primary view-cover-letter-btn">
                        <i class="fas fa-eye"></i> View
                    </button>
                    ${downloadBtnHtml}
                </div>
            `;
            
            // Add event listeners
            const editBtn = coverLetterItem.querySelector('.edit-cover-letter-btn');
            if (editBtn) {
                editBtn.addEventListener('click', function() {
                    if (coverLetterEditor) {
                        coverLetterEditor.style.display = 'block';
                    }
                });
            }
            
            const viewBtn = coverLetterItem.querySelector('.view-cover-letter-btn');
            if (viewBtn) {
                viewBtn.addEventListener('click', function() {
                    // In a real app, would show preview
                    alert('Cover letter preview would open here');
                });
            }
            
            const downloadBtn = coverLetterItem.querySelector('.download-cover-letter-btn');
            if (downloadBtn) {
                downloadBtn.addEventListener('click', function() {
                    handleDownloadImprovedCoverLetter(coverLetterData.filename);
                });
            }
            
            // Add to list
            coverLettersList.appendChild(coverLetterItem);
        }
    }
    
    /**
     * Show a toast notification
     * @param {string} message - Notification message
     * @param {string} type - Notification type (success, error, info)
     */
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}-toast`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 3000);
    }
}); 