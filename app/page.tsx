"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { PlusIcon, SearchIcon, Trash2Icon, EditIcon } from "lucide-react"

interface Note {
  id: string
  title: string
  content: string
  createdAt: Date
  updatedAt: Date
}

export default function MinimalistJournal() {
  const [notes, setNotes] = useState<Note[]>([])
  const [currentNote, setCurrentNote] = useState<Note | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [newNoteTitle, setNewNoteTitle] = useState("")
  const [newNoteContent, setNewNoteContent] = useState("")

  // Load notes from localStorage on mount
  useEffect(() => {
    const savedNotes = localStorage.getItem("journal-notes")
    if (savedNotes) {
      const parsedNotes = JSON.parse(savedNotes).map((note: any) => ({
        ...note,
        createdAt: new Date(note.createdAt),
        updatedAt: new Date(note.updatedAt),
      }))
      setNotes(parsedNotes)
    }
  }, [])

  // Save notes to localStorage whenever notes change
  useEffect(() => {
    localStorage.setItem("journal-notes", JSON.stringify(notes))
  }, [notes])

  const createNewNote = () => {
    if (!newNoteTitle.trim() && !newNoteContent.trim()) return

    const newNote: Note = {
      id: Date.now().toString(),
      title: newNoteTitle.trim() || "Untitled",
      content: newNoteContent.trim(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    setNotes((prev) => [newNote, ...prev])
    setNewNoteTitle("")
    setNewNoteContent("")
    setCurrentNote(newNote)
    setIsEditing(false)
  }

  const updateNote = (id: string, title: string, content: string) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? { ...note, title: title.trim() || "Untitled", content: content.trim(), updatedAt: new Date() }
          : note,
      ),
    )
  }

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((note) => note.id !== id))
    if (currentNote?.id === id) {
      setCurrentNote(null)
      setIsEditing(false)
    }
  }

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-light text-foreground mb-2">Journal</h1>
          <p className="text-muted-foreground">A space for your thoughts</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sidebar - Notes List */}
          <div className="lg:col-span-1 space-y-4">
            {/* Search */}
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-card border-border"
              />
            </div>

            {/* New Note Button */}
            <Button
              onClick={() => {
                setCurrentNote(null)
                setIsEditing(true)
                setNewNoteTitle("")
                setNewNoteContent("")
              }}
              className="w-full justify-start gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <PlusIcon className="w-4 h-4" />
              New Note
            </Button>

            {/* Notes List */}
            <div className="space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto">
              {filteredNotes.map((note) => (
                <Card
                  key={note.id}
                  className={`p-4 cursor-pointer transition-all hover:shadow-md bg-card border-border ${
                    currentNote?.id === note.id ? "ring-2 ring-ring" : ""
                  }`}
                  onClick={() => {
                    setCurrentNote(note)
                    setIsEditing(false)
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <h3 className="font-medium text-card-foreground text-sm line-clamp-1">{note.title}</h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteNote(note.id)
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 h-auto"
                      >
                        <Trash2Icon className="w-3 h-3 text-muted-foreground" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{note.content}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(note.updatedAt)}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2">
            {isEditing ? (
              /* New Note Editor */
              <Card className="p-6 bg-card border-border">
                <div className="space-y-4">
                  <Input
                    placeholder="Note title..."
                    value={newNoteTitle}
                    onChange={(e) => setNewNoteTitle(e.target.value)}
                    className="text-lg font-medium bg-transparent border-none p-0 focus-visible:ring-0"
                  />
                  <Textarea
                    placeholder="Start writing..."
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    className="min-h-[400px] bg-transparent border-none p-0 resize-none focus-visible:ring-0 text-foreground leading-relaxed"
                  />
                  <div className="flex gap-2 pt-4">
                    <Button onClick={createNewNote} className="bg-primary text-primary-foreground hover:bg-primary/90">
                      Save Note
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsEditing(false)
                        setNewNoteTitle("")
                        setNewNoteContent("")
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </Card>
            ) : currentNote ? (
              /* Note Viewer/Editor */
              <Card className="p-6 bg-card border-border">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Input
                      value={currentNote.title}
                      onChange={(e) => updateNote(currentNote.id, e.target.value, currentNote.content)}
                      className="text-lg font-medium bg-transparent border-none p-0 focus-visible:ring-0"
                    />
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => deleteNote(currentNote.id)}>
                        <Trash2Icon className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Created {formatDate(currentNote.createdAt)} • Updated {formatDate(currentNote.updatedAt)}
                  </p>
                  <Textarea
                    value={currentNote.content}
                    onChange={(e) => updateNote(currentNote.id, currentNote.title, e.target.value)}
                    className="min-h-[400px] bg-transparent border-none p-0 resize-none focus-visible:ring-0 text-foreground leading-relaxed"
                  />
                </div>
              </Card>
            ) : (
              /* Empty State */
              <Card className="p-12 text-center bg-card border-border">
                <div className="space-y-4">
                  <EditIcon className="w-12 h-12 text-muted-foreground mx-auto" />
                  <h2 className="text-xl font-light text-card-foreground">Welcome to your journal</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Select a note from the sidebar to read it, or create a new note to get started.
                  </p>
                  <Button
                    onClick={() => {
                      setCurrentNote(null)
                      setIsEditing(true)
                    }}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <PlusIcon className="w-4 h-4 mr-2" />
                    Create your first note
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
