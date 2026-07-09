import { useState, useEffect } from 'react'
import {
  getMemories,
  createMemory,
  searchMemories,
  archiveMemory,
  forgetMemories,
} from '../api/ai'
import AIChatPanel from '../components/ai/AIChatPanel'
import {
  Brain,
  Plus,
  Search,
  Archive,
  Loader2,
  Sparkles,
  MessageCircle,
} from 'lucide-react'

const tabs = [
  { id: 'chat', label: 'Chat', icon: MessageCircle },
  { id: 'memories', label: 'Memories', icon: Brain },
]

export default function AIMemoryPage() {
  const [activeTab, setActiveTab] = useState('chat')
  const [memories, setMemories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [newMemory, setNewMemory] = useState({ content: '', memory_type: 'fact' })
  const [adding, setAdding] = useState(false)
  const [searchQuery, setSearchQuery] = useState([])
  const [searchResults, setSearchResults] = useState(null)
  const [searching, setSearching] = useState(false)
  const [filterType, setFilterType] = useState('')

  const loadMemories = () => {
    setLoading(true)
    getMemories()
      .then((res) => {
        setMemories(res.data?.results || res.data || [])
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadMemories() }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!newMemory.content.trim()) return
    setAdding(true)
    try {
      await createMemory(newMemory)
      setNewMemory({ content: '', memory_type: 'fact' })
      setShowAdd(false)
      loadMemories()
    } catch {}
    setAdding(false)
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) return
    setSearching(true)
    try {
      const res = await searchMemories(searchQuery)
      setSearchResults(res.data?.results || res.data || [])
    } catch {
      setSearchResults([])
    }
    setSearching(false)
  }

  const handleArchive = async (id) => {
    await archiveMemory(id)
    loadMemories()
  }

  const handleForgetType = async (type) => {
    if (!confirm(`Delete all "${type}" memories?`)) return
    await forgetMemories(type)
    loadMemories()
  }

  const filteredMemories = filterType
    ? memories.filter((m) => m.memory_type === filterType)
    : memories

  const memoryTypes = [...new Set(memories.map((m) => m.memory_type))]

  const typeColors = {
    fact: 'bg-blue-100 text-blue-700',
    preference: 'bg-green-100 text-green-700',
    experience: 'bg-yellow-100 text-yellow-700',
    relationship: 'bg-pink-100 text-pink-700',
    skill: 'bg-purple-100 text-purple-700',
    goal: 'bg-orange-100 text-orange-700',
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-text">
          <Brain className="h-7 w-7 text-ai" />
          AI Digital Twin
        </h1>
        <p className="mt-1 text-text-secondary">
          Chat with your AI twin and manage what it learns from you
        </p>
      </div>

      <div className="mb-6 flex gap-1 rounded-xl bg-gray-100 p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === id
                ? 'bg-white text-ai shadow-sm'
                : 'text-text-secondary hover:text-text'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'chat' ? (
        <AIChatPanel />
      ) : (
        <div>
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-text-secondary">
                Your AI learns from these memories to reply on your behalf
              </p>
            </div>
            <button
              onClick={() => setShowAdd(!showAdd)}
              className="flex items-center gap-2 rounded-lg bg-ai px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-600"
            >
              <Plus className="h-4 w-4" />
              Add Memory
            </button>
          </div>

          {showAdd && (
            <form onSubmit={handleAdd} className="mb-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
              <h3 className="mb-3 font-semibold text-text">New Memory</h3>
              <textarea
                value={newMemory.content}
                onChange={(e) => setNewMemory({ ...newMemory, content: e.target.value })}
                placeholder="What should your AI remember? (e.g., 'I love hiking in mountains')"
                className="w-full rounded-lg border border-border px-4 py-3 text-text outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                rows={3}
              />
              <div className="mt-3 flex items-center gap-3">
                <select
                  value={newMemory.memory_type}
                  onChange={(e) => setNewMemory({ ...newMemory, memory_type: e.target.value })}
                  className="rounded-lg border border-border px-3 py-2 text-sm text-text outline-none focus:border-primary"
                >
                  <option value="fact">Fact</option>
                  <option value="preference">Preference</option>
                  <option value="experience">Experience</option>
                  <option value="relationship">Relationship</option>
                  <option value="skill">Skill</option>
                  <option value="goal">Goal</option>
                </select>
                <button
                  type="submit"
                  disabled={adding || !newMemory.content.trim()}
                  className="flex items-center gap-2 rounded-lg bg-ai px-4 py-2 text-sm font-medium text-white hover:bg-purple-600 disabled:opacity-50"
                >
                  {adding && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Memory
                </button>
              </div>
            </form>
          )}

          <div className="mb-6 flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-secondary" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search memories with AI..."
                className="w-full rounded-lg border border-border bg-card py-2.5 pl-9 pr-4 text-sm text-text outline-none focus:border-primary"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={searching || !searchQuery.trim()}
              className="flex items-center gap-2 rounded-lg bg-ai px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-600 disabled:opacity-50"
            >
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              AI Search
            </button>
          </div>

          {searchResults !== null && (
            <div className="mb-6 rounded-2xl border border-purple-200 bg-purple-50 p-4">
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-ai">
                <Sparkles className="h-4 w-4" />
                AI Search Results ({searchResults.length})
              </h3>
              {searchResults.length === 0 ? (
                <p className="text-sm text-text-secondary">No relevant memories found</p>
              ) : (
                <div className="space-y-2">
                  {searchResults.map((m, i) => (
                    <MemoryCard key={m.id || i} memory={m} typeColors={typeColors} />
                  ))}
                </div>
              )}
              <button
                onClick={() => setSearchResults(null)}
                className="mt-3 text-sm text-ai hover:underline"
              >
                Clear results
              </button>
            </div>
          )}

          <div className="mb-4 flex flex-wrap gap-2">
            <button
              onClick={() => setFilterType('')}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                !filterType ? 'bg-ai text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
              }`}
            >
              All ({memories.length})
            </button>
            {memoryTypes.map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  filterType === t ? 'bg-ai text-white' : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                }`}
              >
                {t} ({memories.filter((m) => m.memory_type === t).length})
              </button>
            ))}
          </div>

          {loading ? (
            <div className="py-12 text-center text-text-secondary">Loading memories...</div>
          ) : filteredMemories.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-text-secondary">
              <Brain className="mb-3 h-12 w-12 opacity-30" />
              <p>No memories yet</p>
              <p className="text-sm">Add memories to train your AI Digital Twin</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredMemories.map((memory) => (
                <MemoryCard
                  key={memory.id}
                  memory={memory}
                  typeColors={typeColors}
                  onArchive={() => handleArchive(memory.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function MemoryCard({ memory, typeColors, onArchive }) {
  return (
    <div className="flex items-start justify-between rounded-xl border border-border bg-card p-4 transition-shadow hover:shadow-sm">
      <div className="flex-1">
        <div className="mb-2 flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${typeColors[memory.memory_type] || 'bg-gray-100 text-gray-700'}`}>
            {memory.memory_type}
          </span>
          {memory.importance !== undefined && (
            <span className="text-xs text-text-secondary">
              Importance: {(memory.importance * 100).toFixed(0)}%
            </span>
          )}
        </div>
        <p className="text-sm text-text">{memory.content}</p>
        {memory.source && (
          <p className="mt-1 text-xs text-text-secondary">Source: {memory.source}</p>
        )}
      </div>
      {onArchive && (
        <button
          onClick={onArchive}
          className="ml-3 rounded-lg p-1.5 text-text-secondary transition-colors hover:bg-gray-100 hover:text-text"
          title="Archive"
        >
          <Archive className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}
