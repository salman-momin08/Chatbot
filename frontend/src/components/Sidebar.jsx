import React from 'react';

const Sidebar = ({ conversations, onSelectConversation, onNewChat, isOpen, toggleSidebar }) => {
  return (
    <>
      {/* Hamburger Icon */}
      <button
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 p-2 rounded-md bg-gray-800 text-white hover:bg-gray-700 focus:outline-none"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
        </svg>
      </button>

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-gray-900 text-white transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full pt-16 px-4">
          <button
            onClick={onNewChat}
            className="flex items-center justify-center w-full py-2 mb-4 bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
            </svg>
            New Chat
          </button>

          <div className="flex-1 overflow-y-auto">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">History</h3>
            <ul className="space-y-1">
              {conversations.map((conv) => (
                <li key={conv.id}>
                  <button
                    onClick={() => onSelectConversation(conv.id)}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-gray-800 transition-colors truncate text-sm"
                  >
                    {conv.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      
      {/* Overlay for mobile/when sidebar is open */}
      {isOpen && (
        <div 
            className="fixed inset-0 bg-black opacity-50 z-30"
            onClick={toggleSidebar}
        ></div>
      )}
    </>
  );
};

export default Sidebar;
