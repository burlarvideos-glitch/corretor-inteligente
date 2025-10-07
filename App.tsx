import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { fixTextWithAI, prepareTextForNarration } from './services/geminiService';
import { StatCard } from './components/StatCard';
import { ActionButton } from './components/ActionButton';
import { Toast } from './components/Toast';
import { CopyIcon, WandIcon, ScissorIcon, XMarkIcon, KeyIcon, TrashIcon, MicrophoneIcon } from './components/Icons';
import type { ToastMessage } from './types';

function App() {
  const [text, setText] = useState<string>('');
  const [charToRemove, setCharToRemove] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [apiKey, setApiKey] = useState<string>('');
  const [apiKeyInput, setApiKeyInput] = useState<string>('');

  useEffect(() => {
    const storedKey = localStorage.getItem('google-ai-api-key');
    if (storedKey) {
      setApiKey(storedKey);
    }
  }, []);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type, id: Date.now() });
  };

  const handleSaveApiKey = () => {
    if (!apiKeyInput.trim()) {
      showToast('Por favor, insira uma chave de API.', 'info');
      return;
    }
    localStorage.setItem('google-ai-api-key', apiKeyInput);
    setApiKey(apiKeyInput);
    setApiKeyInput('');
    showToast('✅ Chave de API salva com sucesso!');
  };

  const handleRemoveApiKey = () => {
    localStorage.removeItem('google-ai-api-key');
    setApiKey('');
    showToast('🔑 Chave de API removida.');
  };

  const handleFixText = useCallback(async () => {
    if (!apiKey) {
      showToast('Por favor, salve sua chave de API do Google AI Studio primeiro.', 'info');
      return;
    }
    if (!text.trim()) {
      showToast('Por favor, insira algum texto para corrigir.', 'info');
      return;
    }
    setIsLoading(true);
    setToast(null);
    try {
      const correctedText = await fixTextWithAI(text, apiKey);
      setText(correctedText);
      showToast('✅ Texto corrigido com sucesso pela IA!');
    } catch (error) {
      console.error('Error fixing text with AI:', error);
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.';
      showToast(`❌ ${errorMessage}`, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [text, apiKey]);

  const handlePrepareForNarration = useCallback(async () => {
    if (!apiKey) {
      showToast('Por favor, salve sua chave de API do Google AI Studio primeiro.', 'info');
      return;
    }
    if (!text.trim()) {
      showToast('Por favor, insira algum texto para preparar.', 'info');
      return;
    }
    setIsLoading(true);
    setToast(null);
    try {
      const narrationText = await prepareTextForNarration(text, apiKey);
      setText(narrationText);
      showToast('✅ Texto preparado para narração!');
    } catch (error) {
      console.error('Error preparing text for narration:', error);
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.';
      showToast(`❌ ${errorMessage}`, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [text, apiKey]);

  const handleRemoveChar = useCallback(() => {
    if (!charToRemove) {
      showToast('Por favor, informe o caractere a ser removido.', 'info');
      return;
    }
    setToast(null);
    const originalChar = charToRemove;
    const newText = text.replaceAll(originalChar, '');
    setText(newText);
    showToast(`✅ Todos os caracteres '${originalChar}' foram removidos com sucesso.`);
    setCharToRemove('');
  }, [text, charToRemove]);
  
  const handleCopyToClipboard = useCallback(() => {
    if(!text) {
        showToast('Não há texto para copiar.', 'info');
        return;
    }
    navigator.clipboard.writeText(text);
    showToast('📋 Texto copiado!');
  }, [text]);


  const { wordCount, charCount } = useMemo(() => {
    const trimmedText = text.trim();
    const words = trimmedText ? trimmedText.split(/\s+/).filter(Boolean) : [];
    return {
      wordCount: words.length,
      charCount: text.length,
    };
  }, [text]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex justify-center p-4 sm:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        
        {/* --- Coluna da Esquerda: Controles --- */}
        <aside className="lg:col-span-2 flex flex-col space-y-6 lg:sticky lg:top-8">
          <header className="text-center lg:text-left">
            <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
              Corretor de Texto Inteligente
            </h1>
            <p className="text-gray-400 mt-2">
              Use o poder da IA para aprimorar seus textos com um clique.
            </p>
          </header>

          <section className="p-4 bg-gray-800 rounded-lg border border-gray-700 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-300">
              <KeyIcon />
              <span>Configuração da Chave de API</span>
            </h2>
            {apiKey ? (
               <div className="flex items-center justify-between gap-4">
                  <p className="text-sm text-green-400">
                      Chave de API salva.
                  </p>
                  <button 
                    onClick={handleRemoveApiKey}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-400 bg-red-900/50 hover:bg-red-800/50 rounded-md transition-colors"
                  >
                    <TrashIcon />
                    Remover
                  </button>
               </div>
            ) : (
              <>
                <p className="text-sm text-gray-400">
                  Cole sua chave de API do Google AI Studio para usar a correção por IA.
                </p>
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <input
                    type="password"
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder="Cole sua chave de API aqui"
                    className="w-full flex-grow bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <ActionButton
                    onClick={handleSaveApiKey}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700"
                  >
                    Salvar
                  </ActionButton>
                </div>
              </>
            )}
          </section>

          <div className="grid grid-cols-2 gap-4">
            <StatCard label="Palavras" value={wordCount} />
            <StatCard label="Caracteres" value={charCount} />
          </div>

          <div className="space-y-4">
            <ActionButton
              onClick={handleFixText}
              isLoading={isLoading}
              disabled={!apiKey}
              title={!apiKey ? 'Salve sua chave de API para habilitar a correção com IA' : 'Corrigir o texto usando IA'}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 disabled:text-gray-400"
            >
              <WandIcon />
              Corrigir com IA
            </ActionButton>

            <ActionButton
              onClick={handlePrepareForNarration}
              isLoading={isLoading}
              disabled={!apiKey}
              title={!apiKey ? 'Salve sua chave de API para habilitar esta função' : 'Ajustar pontuação e parágrafos para uma narração fluida'}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-gray-600 disabled:to-gray-700 disabled:text-gray-400"
            >
              <MicrophoneIcon />
              Preparar para Narração
            </ActionButton>

            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-gray-800/80 rounded-lg border border-gray-700">
              <input
                type="text"
                value={charToRemove}
                onChange={(e) => setCharToRemove(e.target.value)}
                maxLength={1}
                placeholder="Caractere"
                className="w-full sm:w-auto flex-grow bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-center focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
                disabled={isLoading}
              />
              <ActionButton
                onClick={handleRemoveChar}
                disabled={isLoading || !charToRemove}
                className="w-full sm:w-auto bg-red-600 hover:bg-red-700 disabled:bg-red-800 disabled:text-gray-400"
              >
                <ScissorIcon />
                Remover
              </ActionButton>
            </div>
            
            <ActionButton
              onClick={handleCopyToClipboard}
              disabled={isLoading || !text}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:text-gray-400"
            >
              <CopyIcon />
              Copiar Texto Corrigido
            </ActionButton>
          </div>
        </aside>

        {/* --- Coluna da Direita: Editor de Texto --- */}
        <main className="lg:col-span-3">
          <div className="relative h-full">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Cole ou digite seu texto aqui..."
              className="w-full min-h-[400px] lg:min-h-[calc(100vh-4rem)] p-4 bg-gray-800 border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-y text-gray-200"
              disabled={isLoading}
            />
            {text && (
                 <button 
                 onClick={() => setText('')}
                 className="absolute top-3 right-3 text-gray-500 hover:text-white transition-colors"
                 aria-label="Limpar texto"
               >
                 <XMarkIcon />
               </button>
            )}
          </div>
        </main>
      </div>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default App;