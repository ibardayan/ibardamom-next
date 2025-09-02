'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"

const ShareModal = ({ isOpen, onClose, recipe }) => {
  const [copied, setCopied] = useState(false)

  if (!isOpen || !recipe) return null

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6">
        {/* Header */}
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold text-gray-800 mb-2">Compartir Receta</h3>
          <h4 className="text-lg font-semibold text-[#647863] mb-2">{recipe.title}</h4>
          {recipe.description && (
            <p className="text-gray-600 text-sm mb-4">{recipe.description}</p>
          )}
          
          {/* Tags */}
          <div className="flex flex-wrap gap-2 justify-center mb-4">
            {recipe.category && (
              <span className="px-3 py-1 bg-[#E9A178] text-white text-xs rounded-full">
                {recipe.category}
              </span>
            )}
            {recipe.ageRange && (
              <span className="px-3 py-1 bg-[#647863] text-white text-xs rounded-full">
                {recipe.ageRange}
              </span>
            )}
          </div>
        </div>

        {/* Share Options */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            onClick={async () => {
              try {
                const recipeUrl = `https://blogfix-quill.preview.emergentagent.com/api/recipe-meta?id=${encodeURIComponent(recipe?.title || 'tortitas-salmon')}`
                const text = `¡Mira esta receta de ${recipe?.title || 'receta deliciosa'}! 🍽️\n\n${recipe?.description || ''}\n\n${recipeUrl}`
                
                // Always go directly to WhatsApp, skip navigator.share
                const whatsappText = encodeURIComponent(text)
                const whatsappUrl = `https://wa.me/?text=${whatsappText}`
                window.open(whatsappUrl, '_blank')
              } catch (error) {
                console.error('Error opening WhatsApp:', error)
                // Final fallback
                const text = `¡Mira esta receta de ${recipe?.title || 'receta deliciosa'}!`
                const whatsappText = encodeURIComponent(text)
                const whatsappUrl = `https://wa.me/?text=${whatsappText}`
                window.open(whatsappUrl, '_blank')
              }
            }}
            className="bg-green-500 hover:bg-green-600 text-white p-3 rounded-xl font-semibold transition-colors"
          >
            📱 WhatsApp
          </button>
          
          <button
            onClick={async () => {
              try {
                const recipeUrl = `https://blogfix-quill.preview.emergentagent.com/api/recipe-meta?id=${encodeURIComponent(recipe?.title || 'tortitas-salmon')}`
                const text = `¡Mira esta receta de ${recipe?.title || 'receta deliciosa'}! 🍽️\n\n${recipe?.description || ''}\n\n${recipeUrl}`
                
                if (navigator.clipboard && navigator.clipboard.writeText) {
                  await navigator.clipboard.writeText(text)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 2000)
                } else {
                  // Fallback for older browsers
                  const textArea = document.createElement('textarea')
                  textArea.value = text
                  document.body.appendChild(textArea)
                  textArea.focus()
                  textArea.select()
                  
                  try {
                    document.execCommand('copy')
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2000)
                  } catch (err) {
                    console.error('Fallback copy failed:', err)
                    alert(`Copia este texto: ${text}`)
                  }
                  
                  document.body.removeChild(textArea)
                }
              } catch (error) {
                console.error('Error copying to clipboard:', error)
                const text = `¡Mira esta receta de ${recipe?.title || 'receta deliciosa'}!`
                alert(`Copia este texto: ${text}`)
              }
            }}
            className="bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-xl font-semibold transition-colors"
          >
            {copied ? '✅ ¡Copiado!' : '📋 Copiar'}
          </button>
        </div>

        <Button onClick={onClose} className="w-full" variant="outline">
          Cerrar
        </Button>
      </div>
    </div>
  )
}

export default ShareModal