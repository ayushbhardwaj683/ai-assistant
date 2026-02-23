'use client';

import { useState, ChangeEvent, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Upload, 
  Link as LinkIcon, 
  Loader, 
  BookOpen, 
  Brain, 
  MessageSquare, 
  ChevronRight,
  Sparkles,
  Menu,
  X,
  Trash2,
  LogOut
} from 'lucide-react';

interface ContentResource {
  id: string; 
  type: 'youtube' | 'pdf';
  title: string;
  status: 'processing' | 'completed' | 'error';
  createdAt: string;
}

const API_URL = "http://127.0.0.1:8000";

export default function Home() {
  const router = useRouter();

  //  AUTHENTICATION 
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (!user) {
      router.push("/login");
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  const [activeTab, setActiveTab] = useState<'upload' | 'resources' | 'flashcards' | 'quiz' | 'chat'>('upload');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Input states
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Core Data States
  const [resources, setResources] = useState<ContentResource[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  
  // Feature States
  const [flashcards, setFlashcards] = useState<any[]>([]);
  const [currentFlashcard, setCurrentFlashcard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  
  const [quiz, setQuiz] = useState<any[]>([]);
  const [showQuizAnswer, setShowQuizAnswer] = useState<number | null>(null);

  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Hello! I\'m your AI learning companion. Ask me anything about your document.' }
  ]);
  const [chatInput, setChatInput] = useState('');

  //  BACKEND INTEGRATION

  const handleProcessContent = async () => {
    if (youtubeUrl) {
      await handleYoutubeSubmit();
    } else if (file) {
      await handleFileUpload();
    }
  };

  const handleYoutubeSubmit = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/process-video`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: youtubeUrl }),
      });
      const data = await res.json();
      
      if (res.ok && data.status === "success") {
        const newResource: ContentResource = {
          id: data.doc_id,
          type: 'youtube',
          title: `YouTube Video (${data.doc_id.slice(0, 5)}...)`,
          status: 'completed',
          createdAt: new Date().toISOString().split('T')[0]
        };
        setResources([...resources, newResource]);
        openResource(data.doc_id); 
        setYoutubeUrl('');
      } else {
        alert(`Backend Error: ${data.detail || 'Failed to process video.'}`);
      }
    } catch (err) {
      alert("Network Error: Could not connect to the backend server.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async () => {
    if (!file) return;
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const res = await fetch(`${API_URL}/process-pdf`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      
      if (res.ok && data.status === "success") {
        const newResource: ContentResource = {
          id: data.doc_id,
          type: 'pdf',
          title: file.name,
          status: 'completed',
          createdAt: new Date().toISOString().split('T')[0]
        };
        setResources([...resources, newResource]);
        openResource(data.doc_id); 
        setFile(null);
      } else {
        alert(`Backend Error: ${data.detail || 'Failed to process PDF.'}`);
      }
    } catch (err) {
      alert("Network Error: Could not connect to the backend server.");
    } finally {
      setIsLoading(false);
    }
  };

  const openResource = (docId: string) => {
    setActiveDocId(docId);
    setFlashcards([]);
    setQuiz([]);
    setMessages([{ role: 'ai', content: 'Resource loaded! Ask me anything about it.' }]);
    setActiveTab('chat');
  };

  const deleteResource = (docId: string, e: React.MouseEvent) => {
    e.stopPropagation(); 
    setResources(prev => prev.filter(r => r.id !== docId));
    if (activeDocId === docId) {
      setActiveDocId(null);
      setActiveTab('resources');
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !activeDocId) return;
    const userMsg = chatInput;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setChatInput('');
    
    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, doc_id: activeDocId }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'ai', content: data.answer }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Sorry, I encountered an error connecting to the server.' }]);
    }
  };

  const generateFlashcards = async () => {
    if (!activeDocId) return;
    setIsGenerating(true);
    try {
      const res = await fetch(`${API_URL}/generate-flashcards`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc_id: activeDocId }),
      });
      const data = await res.json();
      setFlashcards(data);
      setCurrentFlashcard(0);
      setIsFlipped(false);
    } catch (err) {
      alert("Error generating flashcards.");
    } finally {
      setIsGenerating(false);
    }
  };

  const generateQuiz = async () => {
    if (!activeDocId) return;
    setIsGenerating(true);
    try {
      const res = await fetch(`${API_URL}/generate-quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc_id: activeDocId }),
      });
      const data = await res.json();
      setQuiz(data);
    } catch (err) {
      alert("Error generating quiz.");
    } finally {
      setIsGenerating(false);
    }
  };

  const tabs = [
    { id: 'upload', label: 'Upload Content', icon: Upload },
    { id: 'resources', label: 'My Resources', icon: BookOpen },
    { id: 'flashcards', label: 'Flashcards', icon: Sparkles },
    { id: 'quiz', label: 'Quiz', icon: Brain },
    { id: 'chat', label: 'AI Chat', icon: MessageSquare }
  ];

  return (
    <main style={{ backgroundColor: '#F5F1EB' }} className="min-h-screen flex flex-col">
      <header style={{ backgroundColor: '#E7E1D8', borderColor: '#D4CEC2' }} className="border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#A26752' }}>
              <Brain size={24} style={{ color: '#FFFFFF' }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: '#2F2A26' }}>Learning Assistant </h1>
              <p style={{ color: '#7A736D' }} className="text-xs">Your learning companion</p>
            </div>
          </div>
          
        
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="md:hidden w-10 h-10 relative flex items-center justify-center rounded-lg"
            style={{ backgroundColor: '#D4CEC2', color: '#2F2A26' }}
          >
            <Menu className={`absolute transition-all duration-300 ${sidebarOpen ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'}`} size={20} />
            <X className={`absolute transition-all duration-300 ${sidebarOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'}`} size={20} />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside style={{ backgroundColor: '#E7E1D8', borderColor: '#D4CEC2' }} className={`w-64 border-r flex flex-col absolute md:relative z-40 transition-transform duration-300 min-h-[calc(100vh-80px)] ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
          <nav className="p-6 space-y-2 flex-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id as any;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id as any); setSidebarOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200"
                  style={{
                    backgroundColor: isActive ? '#A26752' : 'transparent',
                    color: isActive ? '#FFFFFF' : '#2F2A26'
                  }}
                >
                  <Icon size={18} />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </nav>
          
          <div className="p-6 border-t" style={{ borderColor: '#D4CEC2' }}>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 hover:bg-red-50 text-red-600"
            >
              <LogOut size={18} />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col overflow-y-auto">
        
          {activeTab !== 'upload' && activeTab !== 'resources' && !activeDocId && (
            <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 m-4 md:m-8" role="alert">
              <p className="font-bold">No Resource Selected</p>
              <p>Please upload a new document or select one from "My Resources" to use this feature.</p>
            </div>
          )}

          <div className="flex-1 p-4 md:p-8">
            
            {activeTab === 'upload' && (
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold mb-2" style={{ color: '#2F2A26' }}>Add Learning Content</h1>
                  <p style={{ color: '#7A736D' }}>Upload a PDF or paste a YouTube video to start learning.</p>
                </div>

                <div className="rounded-2xl p-8 border-2 shadow-sm" style={{ backgroundColor: '#FFFFFF', borderColor: '#D4CEC2' }}>

                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#A26752' }}>
                        <LinkIcon size={20} style={{ color: '#FFFFFF' }} />
                      </div>
                      <h2 className="text-xl font-bold" style={{ color: '#2F2A26' }}>YouTube URL</h2>
                    </div>
                    <input
                      type="url"
                      placeholder="https://youtube.com/watch?v=..."
                      value={youtubeUrl}
                      onChange={(e) => {
                        setYoutubeUrl(e.target.value);
                        setFile(null); 
                      }}
                      className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none transition-all"
                      style={{ backgroundColor: '#F5F1EB', borderColor: '#D4CEC2', color: '#2F2A26' }}
                    />
                  </div>

                  <div className="flex items-center my-8">
                    <div className="flex-grow border-t-2" style={{ borderColor: '#D4CEC2' }}></div>
                    <span className="px-4 font-bold" style={{ color: '#7A736D' }}>OR</span>
                    <div className="flex-grow border-t-2" style={{ borderColor: '#D4CEC2' }}></div>
                  </div>

                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#A26752' }}>
                        <Upload size={20} style={{ color: '#FFFFFF' }} />
                      </div>
                      <h2 className="text-xl font-bold" style={{ color: '#2F2A26' }}>PDF Document</h2>
                    </div>
                    <div
                      className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all hover:opacity-80 ${file ? 'border-blue-400 bg-blue-50' : ''}`}
                      style={{ borderColor: file ? '#A26752' : '#D4CEC2', backgroundColor: file ? '#fcfaf8' : '#F5F1EB' }}
                      onClick={() => document.getElementById('file-input')?.click()}
                    >
                      <input 
                        id="file-input" 
                        type="file" 
                        accept=".pdf" 
                        onChange={(e) => {
                          if(e.target.files) {
                            setFile(e.target.files[0]);
                            setYoutubeUrl(''); 
                          }
                        }} 
                        className="hidden" 
                      />
                      <Upload size={32} style={{ color: '#A26752', margin: '0 auto' }} className="mb-3" />
                      <p style={{ color: '#2F2A26' }} className="font-medium">
                        {file ? file.name : 'Click to select or drag and drop a PDF'}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleProcessContent}
                    disabled={isLoading || (!youtubeUrl && !file)}
                    className="mt-8 w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50 text-lg"
                    style={{ backgroundColor: '#A26752', color: '#FFFFFF' }}
                  >
                    {isLoading ? <Loader size={20} className="animate-spin" /> : <Sparkles size={20} />}
                    {isLoading ? 'Processing...' : (youtubeUrl ? 'Process Video' : (file ? 'Process PDF' : 'Select Content to Process'))}
                  </button>

                </div>
              </div>
            )}

            {activeTab === 'resources' && (
              <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold mb-2" style={{ color: '#2F2A26' }}>My Learning Resources</h1>
                <p style={{ color: '#7A736D' }} className="mb-8">{resources.length} {resources.length === 1 ? 'resource' : 'resources'} ready to study</p>
                
                {resources.length === 0 ? (
                  <div className="text-center py-20 bg-white border-2 border-dashed rounded-2xl" style={{ borderColor: '#D4CEC2' }}>
                     <p className="text-lg" style={{ color: '#7A736D' }}>No resources yet. Go to Upload Content to add one!</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {resources.map((resource, idx) => (
                      <div key={`${resource.id}-${idx}`} className="p-6 rounded-2xl border-2 transition-all relative group" style={{ backgroundColor: '#FFFFFF', borderColor: activeDocId === resource.id ? '#A26752' : '#D4CEC2' }}>
                        
                        <button 
                          onClick={(e) => deleteResource(resource.id, e)}
                          className="absolute top-4 right-4 p-2 rounded-lg bg-red-50 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-100"
                          title="Delete Resource"
                        >
                          <Trash2 size={18} />
                        </button>

                        <div className="flex items-start justify-between mb-4 pr-8">
                          <h3 className="font-bold text-lg flex-1 truncate" style={{ color: '#2F2A26' }}>{resource.title}</h3>
                        </div>
                        
                        <div className="mb-4">
                          <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ backgroundColor: '#A26752', color: '#FFFFFF' }}>
                            {resource.type === 'youtube' ? 'Video' : 'PDF'}
                          </span>
                        </div>
                        
                        <p style={{ color: '#7A736D' }} className="text-sm mb-4">Added: {resource.createdAt}</p>
                        
                        <button onClick={() => openResource(resource.id)} className="w-full py-2 rounded-lg flex items-center justify-center gap-2 font-medium transition-all hover:opacity-80" style={{ backgroundColor: '#E7E1D8', color: '#A26752' }}>
                          {activeDocId === resource.id ? 'Currently Open' : 'Open Resource'} <ChevronRight size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'flashcards' && activeDocId && (
              <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold mb-2" style={{ color: '#2F2A26' }}>Study Flashcards</h1>
                
                {flashcards.length === 0 ? (
                  <div className="text-center py-20">
                     <button onClick={generateFlashcards} disabled={isGenerating} className="px-8 py-4 rounded-xl font-bold text-white transition-all hover:opacity-90 disabled:opacity-50" style={{ backgroundColor: '#A26752' }}>
                       {isGenerating ? 'Generating AI Flashcards...' : '✨ Generate Flashcards'}
                     </button>
                  </div>
                ) : (
                  <>
                    <p style={{ color: '#7A736D' }} className="text-center mb-8">{currentFlashcard + 1} of {flashcards.length} cards</p>
                    <div className="rounded-2xl p-10 min-h-64 flex flex-col items-center justify-center cursor-pointer transition-all border-2 shadow-sm" style={{ backgroundColor: isFlipped ? '#E7E1D8' : '#FFFFFF', borderColor: '#D4CEC2' }} onClick={() => setIsFlipped(!isFlipped)}>
                      <div className="text-center">
                        <p style={{ color: '#7A736D' }} className="text-xs font-semibold uppercase mb-6">
                          {isFlipped ? 'Answer' : 'Question'}
                        </p>
                        <p className="text-2xl font-bold leading-relaxed" style={{ color: '#2F2A26' }}>
                          {isFlipped ? flashcards[currentFlashcard].answer : flashcards[currentFlashcard].question}
                        </p>
                      </div>
                      <p style={{ color: '#7A736D' }} className="text-xs mt-8">Click to flip card</p>
                    </div>

                    <div className="flex gap-4 mt-8">
                      <button onClick={() => { setCurrentFlashcard(prev => (prev - 1 + flashcards.length) % flashcards.length); setIsFlipped(false); }} className="flex-1 py-3 rounded-xl font-semibold transition-all hover:opacity-90" style={{ backgroundColor: '#E7E1D8', color: '#2F2A26' }}>
                        Previous
                      </button>
                      <button onClick={() => { setCurrentFlashcard(prev => (prev + 1) % flashcards.length); setIsFlipped(false); }} className="flex-1 py-3 rounded-xl font-semibold transition-all hover:opacity-90" style={{ backgroundColor: '#A26752', color: '#FFFFFF' }}>
                        Next
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === 'quiz' && activeDocId && (
              <div className="max-w-2xl mx-auto">
                <h1 className="text-3xl font-bold mb-2" style={{ color: '#2F2A26' }}>Quiz Time</h1>
                
                {quiz.length === 0 ? (
                  <div className="text-center py-20">
                     <button onClick={generateQuiz} disabled={isGenerating} className="px-8 py-4 rounded-xl font-bold text-white transition-all hover:opacity-90 disabled:opacity-50" style={{ backgroundColor: '#A26752' }}>
                       {isGenerating ? 'Generating AI Quiz...' : '✨ Generate AI Quiz'}
                     </button>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {quiz.map((q, idx) => (
                      <div key={idx} className="rounded-2xl p-8 border-2" style={{ backgroundColor: '#FFFFFF', borderColor: '#D4CEC2' }}>
                        <h3 className="text-xl font-bold mb-6" style={{ color: '#2F2A26' }}>{idx + 1}. {q.question}</h3>
                        <div className="space-y-3">
                          {q.options.map((option: string, i: number) => (
                            <div key={i} className="w-full p-4 text-left rounded-xl border-2" style={{ backgroundColor: '#F5F1EB', borderColor: '#D4CEC2', color: '#2F2A26' }}>
                              {option}
                            </div>
                          ))}
                        </div>
                        <button 
                          onClick={() => setShowQuizAnswer(showQuizAnswer === idx ? null : idx)} 
                          className="mt-6 text-sm font-bold underline" 
                          style={{ color: '#A26752' }}
                        >
                          {showQuizAnswer === idx ? 'Hide Answer' : 'Show Answer'}
                        </button>
                        {showQuizAnswer === idx && (
                          <div className="mt-4 p-4 rounded-lg bg-green-50 border border-green-200 text-green-800 font-medium">
                            Correct Answer: {q.answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'chat' && activeDocId && (
              <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-200px)]">
                <h1 className="text-3xl font-bold mb-2" style={{ color: '#2F2A26' }}>Ask Your AI Tutor</h1>
                <p style={{ color: '#7A736D' }} className="mb-6">Questions about your selected learning material</p>

                <div className="flex-1 rounded-t-2xl p-6 overflow-y-auto border-2 flex flex-col space-y-4" style={{ backgroundColor: '#FFFFFF', borderColor: '#D4CEC2', borderBottomWidth: '0px' }}>
                    {messages.map((msg, idx) => (
                      <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className="max-w-[80%] p-4 rounded-2xl shadow-sm" style={{ backgroundColor: msg.role === 'user' ? '#A26752' : '#E7E1D8', color: msg.role === 'user' ? '#FFFFFF' : '#2F2A26' }}>
                          <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </div>
                    ))}
                </div>

                <div className="p-4 rounded-b-2xl border-2 flex gap-2 shadow-sm" style={{ backgroundColor: '#FFFFFF', borderColor: '#D4CEC2' }}>
                  <input 
                    type="text" 
                    placeholder="Ask a question..." 
                    value={chatInput} 
                    onChange={(e) => setChatInput(e.target.value)} 
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()} 
                    className="flex-1 px-4 py-3 rounded-xl border-2 focus:outline-none transition-all" 
                    style={{ backgroundColor: '#F5F1EB', borderColor: '#D4CEC2', color: '#2F2A26' }} 
                  />
                  <button onClick={handleSendMessage} className="px-8 py-3 rounded-xl font-bold transition-all hover:opacity-90" style={{ backgroundColor: '#A26752', color: '#FFFFFF' }}>
                    Send
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </main>
  );
}