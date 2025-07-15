import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SimpleEmailForm: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const formUrl =
        'https://docs.google.com/forms/d/1_ddK9Lmn5Xn68frpsNMLel1s8eyuD-2ov959KPwNYEk/formResponse';

      const form = new FormData();
      if (name.trim()) form.append('entry.1636224620', name);
      form.append('entry.786807798', email);
      if (phone.trim()) form.append('entry.352052880', phone);

      await fetch(formUrl, {
        method: 'POST',
        mode: 'no-cors',
        body: form,
      });

      setSuccess(true);
    } catch (err) {
      setError('Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 成功后2秒跳转主页
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        navigate('/');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [success, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-lg shadow-md w-full max-w-md"
      >
        <h2 className="text-lg font-semibold mb-4">Join Our Waitlist</h2>

        {success ? (
          <p className="text-green-600">Thank you! You've been added.</p>
        ) : (
          <>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name (optional)"
              className="w-full border p-3 rounded mb-2"
              disabled={isSubmitting}
            />

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full border p-3 rounded mb-2"
              disabled={isSubmitting}
              required
            />

            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your phone (optional)"
              className="w-full border p-3 rounded mb-2"
              disabled={isSubmitting}
            />

            {error && <p className="text-red-600 mb-2">{error}</p>}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-orange-500 text-white py-3 rounded hover:bg-orange-600"
            >
              {isSubmitting ? 'Submitting...' : 'Join Now'}
            </button>
          </>
        )}
      </form>
    </div>
  );
};

export default SimpleEmailForm;



