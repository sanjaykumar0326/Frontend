import { useState, useEffect } from 'react';
import EventItem from './EventItem';
import { FiCalendar, FiInbox } from 'react-icons/fi';

const EventList = ({ events, onEdit, onDelete, onToggleComplete }) => {
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [pastEvents, setPastEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    const now = new Date();
    
    const upcoming = [];
    const past = [];
    
    events.forEach(event => {
      const eventDateTime = new Date(`${event.date}T${event.time}`);
      if (eventDateTime >= now || !event.completed) {
        upcoming.push(event);
      } else {
        past.push(event);
      }
    });

    // Sort upcoming events by date and time (soonest first)
    upcoming.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateA - dateB;
    });

    // Sort past events by date and time (most recent first)
    past.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateB - dateA;
    });

    setUpcomingEvents(upcoming);
    setPastEvents(past);
  }, [events]);

  const renderEmptyState = () => (
    <div className="text-center py-12">
      <div className="mx-auto w-16 h-16 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-full mb-4">
        <FiInbox size={32} className="text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
        No {activeTab} events
      </h3>
      <p className="text-gray-500 dark:text-gray-400">
        {activeTab === 'upcoming' 
          ? 'Add an event to get started!' 
          : 'Completed events will appear here'}
      </p>
    </div>
  );

  const renderEvents = (eventList) => {
    if (eventList.length === 0) return renderEmptyState();
    
    return (
      <div className="space-y-3">
        {eventList.map((event) => (
          <EventItem
            key={event.id}
            event={event}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleComplete={onToggleComplete}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex -mb-px">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
              activeTab === 'upcoming'
                ? 'border-blue-500 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <div className="flex items-center justify-center">
              <FiCalendar className="mr-2" />
              Upcoming {upcomingEvents.length > 0 && `(${upcomingEvents.length})`}
            </div>
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
              activeTab === 'past'
                ? 'border-blue-500 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
          >
            <div className="flex items-center justify-center">
              <FiCalendar className="mr-2" />
              Past {pastEvents.length > 0 && `(${pastEvents.length})`}
            </div>
          </button>
        </nav>
      </div>
      
      <div className="p-6">
        {activeTab === 'upcoming' ? renderEvents(upcomingEvents) : renderEvents(pastEvents)}
      </div>
    </div>
  );
};

export default EventList;
