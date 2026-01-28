'use client';

import React, { useState, useEffect } from 'react';

interface ItemData {
  id: string;     // The network identifier
  title: string;  // The display title
  type: string;   // The hardware model
}

// Available hardware options for the dropdown
const HARDWARE_OPTIONS = [
  "Limelight 2",
  "Limelight 3",
  "Limelight 3A",
  "Limelight 4",
  "Limelight 4 (Hailo)"
];

export default function GridPage() {
  // Main list of limelight objects
  const [items, setItems] = useState<ItemData[]>([]);
  
  // Flag to ensure client-side hydration matches initial render
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Track which item is currently selected for the detail view
  const [selectedItem, setSelectedItem] = useState<ItemData | null>(null);

  // Modal form state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null); // Track if we are editing
  
  const [customIdInput, setCustomIdInput] = useState("");
  const [customTypeInput, setCustomTypeInput] = useState(HARDWARE_OPTIONS[0]);

  /**
   * Load data from LocalStorage on component mount.
   */
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedData = localStorage.getItem('limelight-cache');
      if (savedData) {
        try {
          setItems(JSON.parse(savedData));
        } catch (error) {
          console.error("Error parsing cache:", error);
        }
      }
    }
    setIsLoaded(true);
  }, []);

  /**
   * Save data to LocalStorage whenever the items list changes.
   */
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('limelight-cache', JSON.stringify(items));
    }
  }, [items, isLoaded]);

  // Opens the modal for CREATING a new item
  const handleOpenModal = () => {
    setEditingId(null); // Not editing
    setCustomIdInput(""); 
    setCustomTypeInput(HARDWARE_OPTIONS[0]);
    setIsModalOpen(true);
  };

  // Opens the modal for EDITING an existing item
  const handleEditItem = (item: ItemData) => {
    setEditingId(item.id); // Store original ID to identify which item to update
    setCustomIdInput(item.id);
    setCustomTypeInput(item.type);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // Removes an item from the list
  const handleRemoveItem = (id: string) => {
    if (confirm("Are you sure you want to remove this Limelight permanently?")) {
      const newItems = items.filter(item => item.id !== id);
      setItems(newItems);
      setSelectedItem(null); // Close detail view
    }
  };

  // Process the creation OR update of a Limelight object
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault(); 
    if (!customIdInput.trim()) return; 

    const newItem: ItemData = {
      id: customIdInput,
      title: `${customIdInput}`,
      type: customTypeInput,
    };

    if (editingId) {
      // Update existing
      setItems(items.map(item => item.id === editingId ? newItem : item));
      // Update the selected view if we just edited the one currently open
      if (selectedItem?.id === editingId) {
        setSelectedItem(newItem);
      }
    } else {
      // Create new
      setItems([...items, newItem]);
    }

    setIsModalOpen(false);
  };

  // clear all data from state and selection
  const clearList = () => {
    if(confirm("Are you sure you want to clear all limelights?")) {
      setItems([]);
      setSelectedItem(null);
    }
  };

  if (!isLoaded) return null; 

  return (
    <div className="min-h-screen bg-gray-900 p-8 bg-gradient-to-b from-gray-800 to-gray-500 relative flex flex-col">
      <div className="max-w-7xl mx-auto w-full">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-bold text-green-500">
              5801 Limelights
            </h1>
            {items.length > 0 && (
               <button onClick={clearList} className="text-xs text-red-400 underline hover:text-red-300">
                 Clear All
               </button>
            )}
          </div>
          
          <button
            onClick={handleOpenModal}
            className="mt-4 md:mt-0 px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg transition-colors shadow-lg active:transform active:scale-95"
          >
            + Add Limelight
          </button>
        </div>

        {/* Selection Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-10">
          {items.map((item, index) => (
            <GridButton 
              key={`${item.id}-${index}`} 
              data={item} 
              isSelected={selectedItem?.id === item.id}
              onClick={() => setSelectedItem(item)}
            />
          ))}
        </div>

        {items.length === 0 && (
          <div className="text-center text-gray-400 mt-20 italic">
            No limelights yet. Click "Add Limelight" to start.
          </div>
        )}

        {/* Detail View Panel */}
        {selectedItem && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-full h-px bg-gray-600/50 mb-8"></div>
            {/* Key prop forces re-mount when selection changes */}
            <LimelightDetailPanel 
              key={selectedItem.id} 
              data={selectedItem}
              onRename={() => handleEditItem(selectedItem)}
              onRemove={() => handleRemoveItem(selectedItem.id)}
            />
          </div>
        )}

      </div>

      {/* Creation/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={handleCloseModal}
          ></div>

          <div className="relative w-full max-w-md bg-gray-900 rounded-2xl p-8 border border-green-500/50 shadow-[0_0_30px_rgba(34,197,94,0.3)] animate-in fade-in zoom-in duration-200">
            <h2 className="text-2xl font-bold text-white mb-2">
              {editingId ? "Edit Limelight" : "New Limelight"}
            </h2>
            <p className="text-gray-400 mb-6 text-sm">
              Configure your camera connection settings.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              
              {/* ID Input */}
              <div>
                <label className="block text-green-400 text-sm font-bold mb-2">
                  Custom ID
                </label>
                <input
                  type="text"
                  autoFocus
                  value={customIdInput}
                  onChange={(e) => setCustomIdInput(e.target.value)}
                  placeholder="e.g. limelight-sky"
                  className="w-full px-4 py-3 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all placeholder-gray-600"
                />
              </div>

              {/* Hardware Type Dropdown */}
              <div>
                <label className="block text-green-400 text-sm font-bold mb-2">
                  Hardware Type
                </label>
                <div className="relative">
                  <select
                    value={customTypeInput}
                    onChange={(e) => setCustomTypeInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all appearance-none cursor-pointer"
                  >
                    {HARDWARE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                    </svg>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!customIdInput.trim()}
                  className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white font-bold rounded-lg shadow-lg shadow-green-900/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingId ? "Save Changes" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------------------------
// Handles background pinging, uptime counting, and MJPEG streaming
// ----------------------------------------------------------------------
interface DetailPanelProps {
  data: ItemData;
  onRename: () => void;
  onRemove: () => void;
}

const LimelightDetailPanel = ({ data, onRename, onRemove }: DetailPanelProps) => {
  const [status, setStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');
  const [uptimeSeconds, setUptimeSeconds] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Stream URL
  const streamUrl = `http://${data.id}.local:5800/`; 
  
  // Config Dashboard URL used for connectivity checks
  const checkUrl = `http://${data.id}.local:5801`;

  // Monitor connectivity status
  useEffect(() => {
    let isMounted = true;

    const checkConnection = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        await fetch(checkUrl, { 
          method: 'HEAD', 
          mode: 'no-cors', 
          signal: controller.signal 
        });
        
        clearTimeout(timeoutId);
        if (isMounted) setStatus('connected');
      } catch (err) {
        if (isMounted) setStatus('disconnected');
      }
    };

    checkConnection();
    const intervalId = setInterval(checkConnection, 2000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [checkUrl]);

  // Increment uptime counter when connected
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === 'connected') {
      timer = setInterval(() => setUptimeSeconds(prev => prev + 1), 1000);
    } else {
      setUptimeSeconds(0);
    }
    return () => clearInterval(timer);
  }, [status]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gray-800/50 rounded-2xl border border-gray-600 overflow-hidden shadow-2xl relative">
      <div className="p-6">
        
        {/* Detail Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-wide">{data.title}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-gray-400 font-mono text-sm bg-gray-900 px-2 py-0.5 rounded border border-gray-700">
                {data.type}
              </span>
              <span className="text-gray-500 text-sm">•</span>
              <span className="text-gray-400 font-mono text-sm">
                {data.id}.local
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Status & Uptime Container */}
            <div className="flex items-center gap-6 bg-gray-900/50 p-3 rounded-xl border border-gray-700">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Status</span>
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-bold border ${
                  status === 'connected' 
                    ? 'bg-green-900/30 text-green-400 border-green-500/30' 
                    : status === 'disconnected'
                    ? 'bg-red-900/30 text-red-400 border-red-500/30'
                    : 'bg-yellow-900/30 text-yellow-400 border-yellow-500/30'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${
                    status === 'connected' ? 'bg-green-500 animate-pulse' : 
                    status === 'disconnected' ? 'bg-red-500' : 'bg-yellow-500'
                  }`}></span>
                  {status.toUpperCase()}
                </div>
              </div>

              <div className="flex items-center gap-2 border-l border-gray-700 pl-6">
                <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Uptime</span>
                <span className="font-mono text-xl text-white">
                  {formatTime(uptimeSeconds)}
                </span>
              </div>
            </div>

            {/* Menu Button (3 Dots) */}
            <div className="relative">
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-3 bg-gray-900/50 hover:bg-gray-700 text-gray-400 hover:text-white rounded-xl border border-gray-700 transition-colors"
              >
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                </svg>
              </button>

              {/* Dropdown Menu */}
              {isMenuOpen && (
                <>
                  {/* Invisible Backdrop to close menu on click outside */}
                  <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)}></div>
                  
                  <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-xl border border-gray-700 z-20 overflow-hidden animate-in fade-in zoom-in duration-100 origin-top-right">
                    <button 
                      onClick={() => { setIsMenuOpen(false); onRename(); }}
                      className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-gray-700 hover:text-white flex items-center gap-2"
                    >
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                       Rename / Edit
                    </button>
                    <button 
                      onClick={() => { setIsMenuOpen(false); onRemove(); }}
                      className="w-full text-left px-4 py-3 text-sm text-red-400 hover:bg-gray-700 hover:text-red-300 flex items-center gap-2 border-t border-gray-700"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      Remove
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Camera Feed Area */}
        <div className="w-full bg-black rounded-xl border border-gray-700 overflow-hidden relative min-h-[400px] flex items-center justify-center group">
          {status === 'connected' ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img 
              src={streamUrl} 
              alt={`Stream from ${data.id}`}
              className="w-full h-full object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="flex flex-col items-center text-gray-500">
              <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              <p>Camera Feed Unavailable</p>
              <p className="text-xs mt-1 opacity-70">Waiting for connection...</p>
            </div>
          )}

          {/* Overlay Link */}
          <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
            <a 
              href={checkUrl} 
              target="_blank" 
              rel="noreferrer"
              className="bg-black/80 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-bold backdrop-blur-md transition-colors"
            >
              Open Config ↗
            </a>
          </div>
        </div>

      </div>
    </div>
  );
};

// ----------------------------------------------------------------------
// Selects a Limelight to view in the detail panel
// ----------------------------------------------------------------------
interface GridButtonProps {
  data: ItemData;
  isSelected: boolean;
  onClick: () => void;
}

const GridButton = ({ data, isSelected, onClick }: GridButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={`
        group
        flex flex-col items-center justify-center
        h-40 p-4
        rounded-xl shadow-sm border 
        transition-all duration-300 ease-in-out
        cursor-pointer
        text-center
        ${isSelected 
          ? 'bg-green-900/20 border-green-500 shadow-[0_0_15px_rgba(34,197,94,0.3)] -translate-y-1' 
          : 'bg-gray-800 border-gray-600 hover:bg-gray-700 hover:border-green-500/50 hover:-translate-y-1'
        }
      `}
    >
      <span className={`text-lg font-bold break-all transition-colors ${
        isSelected ? 'text-green-400' : 'text-gray-300 group-hover:text-green-400'
      }`}>
        {data.title}
      </span>
      
      <div className={`mt-2 flex flex-col items-center gap-1 text-[10px] font-mono px-2 py-1 rounded border transition-colors ${
        isSelected 
          ? 'bg-green-900/50 text-green-200 border-green-500/50' 
          : 'bg-gray-900 text-gray-400 border-gray-700 group-hover:border-gray-500'
      }`}>
        <span className="font-bold uppercase tracking-wider">{data.type}</span>
      </div>
    </button>
  );
};