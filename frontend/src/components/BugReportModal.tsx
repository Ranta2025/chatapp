import { useState, type ChangeEvent, type FormEvent } from 'react';
import api from '../api/axios';
import { WarningIcon } from './ui/icons';
import { useEscapeToClose } from '../hooks/useEscapeToClose';

interface BugReportModalProps {
    isOpen: boolean;
    onClose: () => void;
}

interface BugReportFormData {
    title: string;
    description: string;
    steps: string;
    expected: string;
    actual: string;
    userEmail: string;
}

type SubmitStatus = 'success' | 'error' | null;

export default function BugReportModal({ isOpen, onClose }: BugReportModalProps) {
    const [formData, setFormData] = useState<BugReportFormData>({
        title: '',
        description: '',
        steps: '',
        expected: '',
        actual: '',
        userEmail: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<SubmitStatus>(null);

    // Detectar información del sistema automáticamente
    const getSystemInfo = () => {
        const ua = navigator.userAgent;
        let browser = 'Unknown';
        
        if (ua.includes('Chrome') && !ua.includes('Edg')) browser = 'Chrome';
        else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';
        else if (ua.includes('Firefox')) browser = 'Firefox';
        else if (ua.includes('Edg')) browser = 'Edge';
        else if (ua.includes('Opera') || ua.includes('OPR')) browser = 'Opera';

        let os = 'Unknown';
        if (ua.includes('Windows')) os = 'Windows';
        else if (ua.includes('Mac')) os = 'macOS';
        else if (ua.includes('Linux')) os = 'Linux';
        else if (ua.includes('Android')) os = 'Android';
        else if (ua.includes('iOS')) os = 'iOS';

        const screenSize = `${window.screen.width}x${window.screen.height}`;

        return { browser, os, screenSize };
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name as keyof BugReportFormData]: value
        });
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        setSubmitStatus(null);

        try {
            const systemInfo = getSystemInfo();
            const reportData = {
                ...formData,
                ...systemInfo
            };

            await api.post<unknown>('/api/v1/bug-report', reportData);
            
            setSubmitStatus('success');
            
            // Limpiar formulario
            setFormData({
                title: '',
                description: '',
                steps: '',
                expected: '',
                actual: '',
                userEmail: ''
            });

            // Cerrar modal después de 2 segundos
            setTimeout(() => {
                onClose();
                setSubmitStatus(null);
            }, 2000);

        } catch (error) {
            console.error('Error al enviar reporte:', error);
            setSubmitStatus('error');
        } finally {
            setIsSubmitting(false);
        }
    };

    useEscapeToClose(onClose, isOpen);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="bg-slate-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-fg/10">
                {/* Header */}
                <div className="sticky top-0 z-10 bg-slate-900 border-b border-fg/[0.06] px-6 py-4 flex justify-between items-center rounded-t-2xl">
                    <div className="flex items-center gap-2">
                        <WarningIcon className="w-5 h-5 text-amber-400" />
                        <h2 className="text-lg font-semibold text-fg">Reportar un problema</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="icon-btn"
                        aria-label="Cerrar"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <p className="text-slate-400 text-sm">
                        ¡Gracias por ayudarnos a mejorar! Tu reporte será enviado directamente a nuestro equipo de desarrollo.
                    </p>

                    {/* Título */}
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">
                            Título <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            placeholder="Ej: El botón de enviar no funciona"
                            className="w-full px-4 py-3 bg-slate-800/80 border border-fg/10 rounded-xl text-fg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-colors"
                        />
                    </div>

                    {/* Descripción */}
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">
                            Descripción <span className="text-red-400">*</span>
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            rows={3}
                            placeholder="Describe el problema que encontraste..."
                            className="w-full px-4 py-3 bg-slate-800/80 border border-fg/10 rounded-xl text-fg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-colors"
                        />
                    </div>

                    {/* Pasos para reproducir */}
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">
                            Pasos para Reproducir
                        </label>
                        <textarea
                            name="steps"
                            value={formData.steps}
                            onChange={handleChange}
                            rows={3}
                            placeholder="1. Ir a la página de login&#10;2. Ingresar credenciales&#10;3. Hacer clic en enviar..."
                            className="w-full px-4 py-3 bg-slate-800/80 border border-fg/10 rounded-xl text-fg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-colors"
                        />
                    </div>

                    {/* Comportamiento esperado y actual en dos columnas */}
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">
                                Comportamiento Esperado
                            </label>
                            <textarea
                                name="expected"
                                value={formData.expected}
                                onChange={handleChange}
                                rows={2}
                                placeholder="¿Qué debería pasar?"
                                className="w-full px-4 py-3 bg-slate-800/80 border border-fg/10 rounded-xl text-fg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1.5">
                                Comportamiento Actual
                            </label>
                            <textarea
                                name="actual"
                                value={formData.actual}
                                onChange={handleChange}
                                rows={2}
                                placeholder="¿Qué pasa realmente?"
                                className="w-full px-4 py-3 bg-slate-800/80 border border-fg/10 rounded-xl text-fg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-colors"
                            />
                        </div>
                    </div>

                    {/* Email del usuario */}
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">
                            Tu Email (opcional)
                        </label>
                        <input
                            type="email"
                            name="userEmail"
                            value={formData.userEmail}
                            onChange={handleChange}
                            placeholder="tu@email.com"
                            className="w-full px-4 py-3 bg-slate-800/80 border border-fg/10 rounded-xl text-fg placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-colors"
                        />
                        <p className="text-slate-400 text-xs mt-1">
                            Por si necesitamos contactarte para más detalles
                        </p>
                    </div>

                    {/* Información del sistema */}
                    <div className="bg-fg/5 border border-fg/10 rounded-lg p-4">
                        <p className="text-slate-400 text-sm flex items-center gap-2">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            La información de tu navegador y sistema será incluida automáticamente
                        </p>
                    </div>

                    {/* Mensaje de estado */}
                    {submitStatus === 'success' && (
                        <div className="bg-green-500/20 border border-green-500 rounded-lg p-4 flex items-center gap-2">
                            <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="text-green-200 font-semibold">¡Reporte enviado exitosamente! Gracias por tu ayuda 🎉</span>
                        </div>
                    )}

                    {submitStatus === 'error' && (
                        <div className="bg-red-500/20 border border-red-500 rounded-lg p-4 flex items-center gap-2">
                            <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            <span className="text-red-200">Error al enviar el reporte. Por favor, intenta de nuevo.</span>
                        </div>
                    )}

                    {/* Botones */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary flex-1"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn-primary flex-1"
                        >
                            {isSubmitting ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Enviando...
                                </span>
                            ) : (
                                'Enviar Reporte'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
