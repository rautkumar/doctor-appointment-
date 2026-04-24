import React, { useEffect, useState, useCallback } from "react";

const useFetchDoctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const fetchDoctors = useCallback(async () => {
    const apiUrl = import.meta.env.MODE === 'development'
      ? 'http://localhost:8000/api/doctors'
      : '/api/doctors';

    try {
      setLoading(true);
      setError(null);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(apiUrl, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        signal: controller.signal,
        credentials: 'include'
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      const formattedDoctors = data.map(doctor => ({
        id: doctor.id,
        name: `${doctor.first_name} ${doctor.last_name}`,
        image: doctor.profile_picture || "/images/doctors/default-doctor.png",
        specialization: doctor.specialty,
        experience: `${doctor.years_of_experience} years`,
        availableDays: doctor.availability?.join(', ') || 'Not specified',
        bio: doctor.bio || '',
        rating: doctor.average_rating ? `${doctor.average_rating.toFixed(1)}/5` : 'Not rated',
        languages: doctor.languages?.join(', ') || 'English'
      }));

      setDoctors(formattedDoctors);
    } catch (err) {
      console.error("Error fetching doctors:", err);
      setError({
        message: err.name === 'AbortError' ? 'Request timed out' : 'Failed to fetch doctors',
        details: import.meta.env.MODE === 'development'
          ? `Endpoint: ${apiUrl}\nError: ${err.message}`
          : null,
        isNetworkError: err.name === 'AbortError' ||
          err.message.includes('Failed to fetch')
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors, retryCount]);

  const retry = () => setRetryCount(prev => prev + 1);

  return { doctors, loading, error, retry };
};

const LoadingState = () => (
  <section id="doctor-list" className="min-h-screen bg-blue-50 px-6 py-10">
    <div className="max-w-7xl mx-auto text-center py-20">
      <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600 mb-4"></div>
      <p className="text-xl">Loading doctors...</p>
      <p className="text-sm text-gray-500 mt-2">Fetching the latest doctor information</p>
    </div>
  </section>
);

const ErrorState = ({ error, onRetry }) => (
  <section id="doctor-list" className="min-h-screen bg-blue-50 px-6 py-10">
    <div className="max-w-7xl mx-auto text-center py-20">
      <div className="text-red-500 mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h3 className="text-xl font-semibold mt-2">Oops! Something went wrong</h3>
        <p className="mt-2">{error.message}</p>
        {error.details && (
          <details className="mt-4 text-left max-w-md mx-auto bg-gray-100 p-3 rounded">
            <summary className="cursor-pointer text-sm font-medium">Debug Details</summary>
            <pre className="mt-2 text-xs whitespace-pre-wrap">{error.details}</pre>
          </details>
        )}
      </div>
      <div className="mt-6 space-y-4">
        <p className="text-gray-600">Possible solutions:</p>
        <ul className="text-left max-w-md mx-auto text-gray-600 list-disc pl-5 space-y-1">
          {error.isNetworkError ? (
            <>
              <li>Check your internet connection</li>
              <li>The server might be temporarily unavailable</li>
              {import.meta.env.MODE === 'development' && (
                <li>Ensure the backend server is running at http://localhost:8000</li>
              )}
            </>
          ) : (
            <li>The request couldn't be completed</li>
          )}
          <li>Refresh the page or try again later</li>
          {import.meta.env.MODE === 'development' && (
            <>
              <li>Verify CORS settings on the backend</li>
              <li>Check the API endpoint configuration</li>
            </>
          )}
        </ul>
      </div>
      <button
        onClick={onRetry}
        className="mt-6 bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg hover:bg-blue-700 transition flex items-center mx-auto"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
        </svg>
        Retry
      </button>
    </div>
  </section>
);

const EmptyState = ({ onRetry }) => (
  <div className="text-center py-20 bg-white rounded-lg shadow-sm">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
    <h3 className="text-xl font-medium mt-4">No Doctors Available</h3>
    <p className="text-gray-500 mt-2">We couldn't find any doctors matching your criteria.</p>
    <button
      onClick={onRetry}
      className="mt-4 bg-blue-100 text-blue-600 font-medium py-2 px-4 rounded hover:bg-blue-200 transition"
    >
      Check Again
    </button>
  </div>
);

const DoctorCard = ({ doctor }) => (
  <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition border border-gray-100 flex flex-col h-full">
    <div className="flex items-start space-x-4 mb-4">
      <img
        src={doctor.image}
        alt={doctor.name}
        className="w-20 h-20 rounded-full object-cover border-2 border-blue-100"
        onError={(e) => {
          e.target.src = "/images/doctors/default-doctor.png";
        }}
      />
      <div>
        <h3 className="text-lg font-bold text-gray-800">{doctor.name}</h3>
        <p className="text-blue-600 font-medium">{doctor.specialization}</p>
        <div className="flex items-center mt-1">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span className="text-sm text-gray-600 ml-1">{doctor.rating}</span>
        </div>
      </div>
    </div>

    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
      {doctor.bio || `Dr. ${doctor.name.split(' ')[0]} specializes in ${doctor.specialization} with ${doctor.experience} of experience.`}
    </p>

    <div className="mt-auto space-y-2">
      <div className="flex items-center text-sm text-gray-500">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Available: {doctor.availableDays}</span>
      </div>

      <div className="flex items-center text-sm text-gray-500">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
        </svg>
        <span>Languages: {doctor.languages}</span>
      </div>

      <button className="mt-4 w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        Book Appointment
      </button>
    </div>
  </div>
);

export default function Doctors() {
  const { doctors, loading, error, retry } = useFetchDoctors();

  useEffect(() => {
    const handleHashScroll = () => {
      const hash = window.location.hash;
      if (hash) {
        const el = document.querySelector(hash);
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: "smooth" });
          }, 100);
        }
      }
    };

    handleHashScroll();
  }, []);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={retry} />;

  return (
    <section id="doctor-list" className="min-h-screen bg-blue-50 px-6 py-10">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-blue-800 mb-6">
          Meet Our Doctors
        </h2>
        <p className="text-center text-gray-600 mb-10 max-w-3xl mx-auto">
          Our team of experienced professionals is dedicated to providing the best care.
        </p>

        {doctors.length === 0 ? (
          <EmptyState onRetry={retry} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {doctors.map((doctor) => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}