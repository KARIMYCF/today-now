
import React, { useState, useEffect } from 'react';
import type { Note } from '../types';
import { ICONS } from '../constants';
import Icon from './Icon';
import Modal from './Modal';

interface NotesViewProps {
  notes: Note[];
  addNote: (note: Omit<Note, 'id'>) => void;
  updateNote: (note: Note) => void;
  deleteNote: (noteId: string) => void;
}

const Calculator: React.FC = () => {
    const [display, setDisplay] = useState('0');
    const [equation, setEquation] = useState('');
    const [prevValue, setPrevValue] = useState<string | null>(null);
    const [operator, setOperator] = useState<string | null>(null);
    const [resetNext, setResetNext] = useState(false);

    const handleNum = (num: string) => {
        if (display === '0' || resetNext) {
            setDisplay(num);
            setResetNext(false);
        } else {
            const newDisplay = display + num;
            if (newDisplay.length < 12) { // Limit display length
                 setDisplay(newDisplay);
            }
        }
    };

    const handleOp = (op: string) => {
        const currentVal = parseFloat(display);
        
        if (operator && !resetNext) {
            // Chaining operations (e.g., 5 + 5 + ...)
            if (prevValue) {
                const previous = parseFloat(prevValue);
                let result = 0;
                switch (operator) {
                    case '+': result = previous + currentVal; break;
                    case '-': result = previous - currentVal; break;
                    case '×': result = previous * currentVal; break;
                    case '÷': result = previous / currentVal; break;
                }
                setDisplay(String(result));
                setPrevValue(String(result));
            }
        } else {
            setPrevValue(display);
        }

        setOperator(op);
        setResetNext(true);
        setEquation(`${display} ${op}`);
    };

    const handleEqual = () => {
        if (!operator || !prevValue) return;
        const current = parseFloat(display);
        const previous = parseFloat(prevValue);
        let result = 0;
        switch (operator) {
            case '+': result = previous + current; break;
            case '-': result = previous - current; break;
            case '×': result = previous * current; break;
            case '÷': result = previous / current; break;
        }
        
        // Fix floating point precision
        result = Math.round(result * 1000000000) / 1000000000;
        
        setDisplay(String(result));
        setEquation('');
        setPrevValue(null);
        setOperator(null);
        setResetNext(true);
    };

    const handleClear = () => {
        setDisplay('0');
        setEquation('');
        setPrevValue(null);
        setOperator(null);
        setResetNext(false);
    };
    
    const handlePercent = () => {
        const current = parseFloat(display);
        setDisplay(String(current / 100));
        setResetNext(true);
    };
    
    const handleSign = () => {
        const current = parseFloat(display);
        setDisplay(String(current * -1));
    };

    // Styles XXL pour la calculatrice
    const btnBase = "h-20 w-20 rounded-2xl font-bold text-2xl transition-all duration-200 active:scale-95 flex items-center justify-center shadow-lg border border-white/5 ring-1 ring-white/10";
    const btnNum = `${btnBase} bg-gray-800/80 hover:bg-gray-700 text-white backdrop-blur-sm`;
    const btnOp = `${btnBase} bg-cyan-500 hover:bg-cyan-400 text-white text-3xl shadow-cyan-500/20`;
    const btnAction = `${btnBase} bg-gray-600/80 hover:bg-gray-500 text-gray-100 backdrop-blur-sm`;
    const btnZero = "h-20 w-[calc(100%_-_0.75rem)] rounded-2xl font-bold text-2xl transition-all duration-200 active:scale-95 flex items-center pl-8 shadow-lg border border-white/5 bg-gray-800/80 hover:bg-gray-700 text-white backdrop-blur-sm ring-1 ring-white/10";

    return (
        <div className="glass-card p-8 w-full flex flex-col gap-6 bg-gradient-to-b from-gray-800/60 to-gray-900/60 backdrop-blur-2xl border border-gray-700/50 shadow-2xl rounded-[2rem]">
            {/* Display Screen */}
            <div className="bg-black/50 p-6 rounded-2xl mb-2 flex flex-col items-end justify-end h-40 shadow-inner border border-white/5 relative overflow-hidden">
                {/* Subtle glow effect behind numbers */}
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-500/10 blur-3xl rounded-full pointer-events-none"></div>
                
                <div className="text-gray-400 text-lg h-8 font-mono tracking-widest z-10">{equation}</div>
                <div className="text-6xl font-light text-white tracking-tight overflow-hidden w-full text-right z-10">{Number(display).toLocaleString('fr-FR', { maximumFractionDigits: 8 })}</div>
            </div>

            {/* Keyboard */}
            <div className="grid grid-cols-4 gap-4 place-items-center">
                <button onClick={handleClear} className={btnAction}>AC</button>
                <button onClick={handleSign} className={btnAction}>+/-</button>
                <button onClick={handlePercent} className={btnAction}>%</button>
                <button onClick={() => handleOp('÷')} className={btnOp}>÷</button>
                
                <button onClick={() => handleNum('7')} className={btnNum}>7</button>
                <button onClick={() => handleNum('8')} className={btnNum}>8</button>
                <button onClick={() => handleNum('9')} className={btnNum}>9</button>
                <button onClick={() => handleOp('×')} className={btnOp}>×</button>

                <button onClick={() => handleNum('4')} className={btnNum}>4</button>
                <button onClick={() => handleNum('5')} className={btnNum}>5</button>
                <button onClick={() => handleNum('6')} className={btnNum}>6</button>
                <button onClick={() => handleOp('-')} className={btnOp}>−</button>

                <button onClick={() => handleNum('1')} className={btnNum}>1</button>
                <button onClick={() => handleNum('2')} className={btnNum}>2</button>
                <button onClick={() => handleNum('3')} className={btnNum}>3</button>
                <button onClick={() => handleOp('+')} className={btnOp}>+</button>

                <div className="col-span-2 w-full flex justify-center">
                     <button onClick={() => handleNum('0')} className={btnZero}>0</button>
                </div>
                <button onClick={() => handleNum('.')} className={btnNum}>,</button>
                <button onClick={handleEqual} className={`${btnBase} bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white text-3xl shadow-cyan-500/30`}>=</button>
            </div>
        </div>
    );
};

const NoteForm: React.FC<{ note?: Note; onSave: (note: any) => void; onCancel: () => void; }> = ({ note, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        title: note?.title || '',
        date: note?.date || new Date().toISOString().split('T')[0],
        content: note?.content || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-300">Titre</label>
                <input type="text" name="title" value={formData.title} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" placeholder="Titre de la note..." autoFocus required />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300">Date</label>
                <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1" required />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-300">Contenu</label>
                <textarea name="content" value={formData.content} onChange={handleChange} rows={8} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 mt-1 resize-none" placeholder="Écrivez librement ici..." required />
            </div>
            <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 bg-gray-600 rounded-md hover:bg-gray-500 transition-all duration-200 transform hover:-translate-y-0.5">Annuler</button>
                <button type="submit" className="px-4 py-2 bg-cyan-500 text-white font-bold rounded-md hover:bg-cyan-400 transition-all duration-200 transform hover:-translate-y-0.5">Sauvegarder</button>
            </div>
        </form>
    );
};

const NotesView: React.FC<NotesViewProps> = ({ notes, addNote, updateNote, deleteNote }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingNote, setEditingNote] = useState<Note | undefined>(undefined);

    const openModalForNew = () => {
        setEditingNote(undefined);
        setIsModalOpen(true);
    };

    const openModalForEdit = (note: Note) => {
        setEditingNote(note);
        setIsModalOpen(true);
    };

    const handleSave = (noteData: Omit<Note, 'id'> | Note) => {
        if ('id' in noteData && noteData.id) {
            updateNote(noteData as Note);
        } else {
            addNote(noteData);
        }
        setIsModalOpen(false);
    };

    return (
        <div className="flex flex-col lg:flex-row h-full p-6 gap-8 bg-transparent text-white overflow-hidden">
            {/* Main Notes Area */}
            <div className="flex-1 flex flex-col min-h-0">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold font-oswald">Mes Notes</h2>
                    <button 
                        onClick={openModalForNew} 
                        className="bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-2 hover:bg-cyan-400 transition-all duration-200 transform hover:-translate-y-0.5"
                    >
                        + Nouvelle Note
                    </button>
                </div>

                <div className="overflow-y-auto pr-2 flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 auto-rows-max pb-4 content-start">
                    {notes.length > 0 ? notes.map(note => (
                        <div 
                            key={note.id} 
                            onClick={() => openModalForEdit(note)}
                            className="glass-card p-5 cursor-pointer hover:border-cyan-400 transition-all duration-200 group relative h-fit min-h-[160px]"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-lg font-oswald truncate pr-6">{note.title}</h3>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                                    className="text-gray-500 hover:text-red-500 transition-colors absolute top-4 right-4 opacity-0 group-hover:opacity-100"
                                    title="Supprimer"
                                >
                                    <Icon className="w-5 h-5">{ICONS.delete}</Icon>
                                </button>
                            </div>
                            <p className="text-sm text-gray-400 mb-3">{new Date(note.date).toLocaleDateString('fr-FR')}</p>
                            <p className="text-gray-300 line-clamp-4 whitespace-pre-wrap">{note.content}</p>
                        </div>
                    )) : (
                        <div className="col-span-full flex flex-col items-center justify-center text-gray-400 h-64 glass-card">
                            <p className="text-lg mb-2">Aucune note pour le moment.</p>
                            <p className="text-sm">Utilisez le bouton ci-dessus pour commencer à écrire.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Sidebar: Calculator */}
            <div className="w-full lg:w-[420px] flex-shrink-0 flex flex-col gap-6 justify-start pt-2">
                <Calculator />
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingNote ? 'Modifier la Note' : 'Nouvelle Note'}>
                <NoteForm note={editingNote} onSave={handleSave} onCancel={() => setIsModalOpen(false)} />
            </Modal>
        </div>
    );
};

export default NotesView;
