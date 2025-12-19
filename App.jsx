import { useState, useEffect } from 'react';
import { FiSun, FiMoon, FiBell } from 'react-icons/fi';
import EventForm from './components/EventForm';
import EventList from './components/EventList';
import './App.css';

const API_URL = 'http://localhost:5000/events';

function App() {
  const [events, setEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('darkMode');
      return savedMode ? JSON.parse(savedMode) : window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  const [notification, setNotification] = useState({ show: false, message: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Load events from backend on initial render
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error('Failed to fetch events');
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  // Save dark mode preference to localStorage
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Check for events that need notifications
  useEffect(() => {
    const checkEvents = () => {
      const now = new Date();
      
      events.forEach(event => {
        if (event.completed) return;
        
        const eventDateTime = new Date(`${event.date}T${event.time}`);
        const timeDiff = (eventDateTime - now) / 1000; // Difference in seconds
        
        // Show notification if event time is within the next minute
        if (timeDiff > 0 && timeDiff <= 60) {
          showNotification(`Event "${event.title}" is starting soon!`);
          
          // Mark as completed after showing notification
          setTimeout(() => {
            setEvents(prevEvents => 
              prevEvents.map(evt => 
                evt.id === event.id ? { ...evt, completed: true } : evt
              )
            );
          }, 1000);
        }
      });
    };

    const interval = setInterval(checkEvents, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, [events]);

  const showNotification = (message) => {
    // Request permission for notifications if not already granted
    if (Notification.permission !== 'granted') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification('Event Reminder', { body: message });
        }
      });
    } else {
      new Notification('Event Reminder', { body: message });
    }
    
    // Show in-app notification
    setNotification({ show: true, message });
    setTimeout(() => setNotification({ show: false, message: '' }), 5000);
  };

  const addEvent = async (newEvent) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEvent),
      });
      if (!res.ok) throw new Error('Failed to add event');
      const data = await res.json();
      setEvents([...events, data]);
      showNotification(`Added event: ${data.title}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateEvent = async (updatedEvent) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/${updatedEvent._id || updatedEvent.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedEvent),
      });
      if (!res.ok) throw new Error('Failed to update event');
      const data = await res.json();
      setEvents(events.map(event => (event._id === data._id ? data : event)));
      setEditingEvent(null);
      showNotification(`Updated event: ${data.title}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteEvent = async (id) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete event');
      setEvents(events.filter(event => event._id !== id));
      showNotification('Deleted event');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (event) => {
    setEditingEvent(event);
    // Scroll to form
    document.getElementById('event-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const cancelEditing = () => {
    setEditingEvent(null);
  };

  const toggleComplete = async (id, completed) => {
    setLoading(true);
    setError('');
    try {
      const event = events.find(e => e._id === id || e.id === id);
      if (!event) return;
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...event, completed }),
      });
      if (!res.ok) throw new Error('Failed to update event');
      const data = await res.json();
      setEvents(events.map(e => (e._id === data._id ? data : e)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center">
            <FiBell className="text-2xl text-blue-600 dark:text-blue-400 mr-2" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Event Reminder
            </h1>
          </div>
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <FiSun size={20} /> : <FiMoon size={20} />}
          </button>
        </header>

        {/* In-app notification */}
        {notification.show && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center z-50">
            <FiBell className="mr-2" />
            {notification.message}
          </div>
        )}

        <main className="space-y-8">
          {/* Event Form */}
          <section id="event-form">
            <EventForm 
              onAddEvent={addEvent}
              onUpdateEvent={updateEvent}
              editingEvent={editingEvent}
              onCancelEdit={cancelEditing}
            />
          </section>

          {/* Event List */}
          <section>
            <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
              Your Events
            </h2>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading events...</div>
            ) : error ? (
              <div className="text-center py-8 text-red-500">{error}</div>
            ) : events.length > 0 ? (
              <EventList 
                events={events}
                onEdit={startEditing}
                onDelete={deleteEvent}
                onToggleComplete={toggleComplete}
              />
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center">
                <div className="mx-auto w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
                  <FiBell size={32} className="text-blue-500" />
                </div>
                <h3 className="text-xl font-medium text-gray-900 dark:text-white mb-2">No events yet</h3>
                <p className="text-gray-500 dark:text-gray-400">
                  Add your first event using the form above to get started!
                </p>
              </div>
            )}
          </section>
        </main>

        <footer className="mt-12 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Event Reminder App &copy; {new Date().getFullYear()}</p>
          <p className="mt-1">Built with React, Vite, and Tailwind CSS</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
