import { FiEdit2, FiTrash2, FiBell, FiCalendar, FiClock } from 'react-icons/fi';

const EventItem = ({ event, onEdit, onDelete, onToggleComplete }) => {
  const isToday = new Date(event.date).toDateString() === new Date().toDateString();
  
  const formatDate = (dateString) => {
    const options = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const time = new Date();
    time.setHours(parseInt(hours, 10));
    time.setMinutes(parseInt(minutes, 10));
    return time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div 
      className={`border rounded-lg p-4 mb-3 transition-all duration-200 ${
        isToday 
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
          : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700'
      }`}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center">
            <h3 className={`text-lg font-semibold ${
              event.completed 
                ? 'line-through text-gray-400 dark:text-gray-500' 
                : 'text-gray-800 dark:text-white'
            }`}>
              {event.title}
            </h3>
            {isToday && !event.completed && (
              <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded-full dark:bg-blue-900 dark:text-blue-200">
                Today
              </span>
            )}
            {event.completed && (
              <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-800 text-xs font-medium rounded-full dark:bg-green-900 dark:text-green-200">
                Completed
              </span>
            )}
          </div>
          
          {event.description && (
            <p className="mt-1 text-gray-600 dark:text-gray-300 text-sm">
              {event.description}
            </p>
          )}
          
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <FiCalendar className="mr-1.5" />
              <span>{formatDate(event.date)}</span>
            </div>
            <div className="flex items-center text-gray-600 dark:text-gray-400">
              <FiClock className="mr-1.5" />
              <span>{formatTime(event.time)}</span>
            </div>
          </div>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(event)}
            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full dark:text-gray-400 dark:hover:bg-gray-600 dark:hover:text-blue-400"
            title="Edit event"
          >
            <FiEdit2 size={18} />
          </button>
          <button
            onClick={() => onDelete(event.id)}
            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full dark:text-gray-400 dark:hover:bg-gray-600 dark:hover:text-red-400"
            title="Delete event"
          >
            <FiTrash2 size={18} />
          </button>
        </div>
      </div>
      
      {!event.completed && (
        <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-600">
          <button
            onClick={() => onToggleComplete(event.id, !event.completed)}
            className="flex items-center text-sm text-gray-600 hover:text-green-600 dark:text-gray-300 dark:hover:text-green-400"
          >
            <FiBell className="mr-1.5" />
            {event.completed ? 'Mark as pending' : 'Mark as completed'}
          </button>
        </div>
      )}
    </div>
  );
};

export default EventItem;
