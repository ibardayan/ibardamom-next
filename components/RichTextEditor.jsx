'use client'

import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react'
import dynamic from 'next/dynamic'

// Importación dinámica de React Quill para evitar errores de SSR
const ReactQuill = dynamic(() => import('react-quill'), { ssr: false })
import 'react-quill/dist/quill.snow.css'

const RichTextEditor = forwardRef(({ value, onChange, placeholder = "Escribir contenido..." }, ref) => {
  const [mounted, setMounted] = useState(false)
  const quillRef = useRef(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Registrar formatos personalizados de Quill
  const registerCustomFormats = () => {
    const Quill = window.Quill
    if (!Quill) return

    const Block = Quill.import('blots/block')
    const Parchment = Quill.import('parchment')

    // Blot para callouts
    class CalloutBlot extends Block {
      static create(value) {
        const node = super.create()
        node.classList.add('callout')
        if (value && ['tip', 'important', 'avoid', 'info'].includes(value)) {
          node.classList.add(value)
        }
        return node
      }
      
      static formats(node) {
        const v = ['tip', 'important', 'avoid', 'info'].find(c => node.classList.contains(c))
        return v || null
      }
      
      format(name, value) {
        if (name === CalloutBlot.blotName && value) {
          this.domNode.classList.remove('tip', 'important', 'avoid', 'info')
          this.domNode.classList.add(value)
        } else {
          super.format(name, value)
        }
      }
    }
    CalloutBlot.blotName = 'callout'
    CalloutBlot.tagName = 'DIV'
    
    // Registrar solo si no existe
    try {
      Quill.register(CalloutBlot, true)
      console.log('CalloutBlot registered successfully')
    } catch (error) {
      console.log('CalloutBlot already registered')
    }

    // Attributor para subrayado de H2 (clase en bloque)
    const ClassAttributor = Quill.import('attributors/class/block')
    const H2Underline = new ClassAttributor('h2underline', 'h2-underline', { 
      scope: Parchment.Scope.BLOCK 
    })
    
    try {
      Quill.register(H2Underline, true)
      console.log('H2Underline attributor registered successfully')
    } catch (error) {
      console.log('H2Underline already registered')
    }
  }

  // Función para insertar checkmark verde - VERSION MEJORADA
  const insertCheckmark = () => {
    if (quillRef.current) {
      const quill = quillRef.current.getEditor()
      
      // Enfocar el editor primero
      quill.focus()
      
      const range = quill.getSelection() || quill.getSelection(true)
      const position = range ? range.index : quill.getLength()
      
      // Insertar usando dangerouslyPasteHTML para mejor control
      const checkmarkHTML = `<span style="display: inline-block; width: 16px; height: 16px; background-color: #647863; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px; vertical-align: middle;">✓</span>`
      
      try {
        quill.clipboard.dangerouslyPasteHTML(position, checkmarkHTML + ' ')
        // Posicionar cursor después del checkmark
        setTimeout(() => {
          quill.setSelection(position + 2)
          quill.focus()
        }, 10)
      } catch (error) {
        // Fallback - insertar como texto con formato
        quill.insertText(position, '✓ ', { 
          'background': '#647863',
          'color': 'white',
          'bold': true
        })
        quill.setSelection(position + 2)
      }
    }
  }

  // Exponer funciones al componente padre
  useImperativeHandle(ref, () => ({
    insertCheckmark
  }))

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'align': [] }],
      ['blockquote', 'code-block'],
      [{ 'color': [] }, { 'background': [] }],
      ['link', 'image'],
      ['clean']
    ],
    clipboard: {
      // Permitir pegar HTML personalizado y preservar clases
      matchVisual: false,
    },
  }

  const formats = [
    'header', 'bold', 'italic', 'underline', 'strike',
    'list', 'bullet', 'align', 'blockquote', 'code-block',
    'color', 'background', 'link', 'image', 
    'callout', 'h2underline' // Agregar nuestros formatos personalizados
  ]

  if (!mounted) {
    return (
      <div className="border border-gray-300 rounded-lg p-4 min-h-[200px] bg-gray-50">
        <p className="text-gray-500">Cargando editor...</p>
      </div>
    )
  }

  return (
    <div className="border border-[#647863] rounded-lg">
      {mounted && (
        <>
          <ReactQuill
            ref={quillRef}
            theme="snow"
            value={value || ''}
            onChange={onChange}
            placeholder={placeholder}
            modules={modules}
            formats={formats}
            style={{
              backgroundColor: 'white',
              borderRadius: '8px'
            }}
          />
        </>
      )}
      
      
      <style jsx global>{`
        .ql-toolbar {
          border-top: 1px solid #647863;
          border-left: 1px solid #647863;
          border-right: 1px solid #647863;
          border-bottom: none;
          background-color: #f8f9fa;
          border-top-left-radius: 0;
          border-top-right-radius: 0;
        }
        
        .ql-container {
          border-bottom: 1px solid #647863;
          border-left: 1px solid #647863;
          border-right: 1px solid #647863;
          border-top: none;
          border-bottom-left-radius: 8px;
          border-bottom-right-radius: 8px;
        }
        
        .ql-editor {
          min-height: 300px;
          font-family: 'Nunito', sans-serif;
          font-size: 16px;
          line-height: 1.6;
        }
        
        .ql-toolbar .ql-stroke {
          stroke: #647863;
        }
        
        .ql-toolbar .ql-fill {
          fill: #647863;
        }
        
        .ql-toolbar button:hover {
          background-color: #E9A178;
        }
        
        /* Estilos para elementos con clases CSS en el editor */
        .ql-editor h1 {
          color: #647863;
          font-weight: bold;
          font-size: 2.5rem;
          margin-bottom: 1rem;
          border-bottom: 3px solid #E6A770;
          padding-bottom: 4px;
        }
        
        .ql-editor h2 {
          color: #647863;
          font-weight: 600;
          font-size: 1.875rem;
          margin-top: 1.5rem;
          margin-bottom: 1rem;
        }
        
        .ql-editor h2.h2-underline {
          border-bottom: 3px solid #E6A770;
          padding-bottom: 4px;
        }
        
        .ql-editor h3 {
          color: #647863;
          font-weight: 600;
          font-size: 1.5rem;
          margin-top: 1rem;
          margin-bottom: 0.75rem;
          background: #F5F7F5;
          border-left: 6px solid #647863;
          padding: 8px 12px;
          border-radius: 6px;
        }
        
        /* Variantes de H3 con diferentes colores */
        .ql-editor h3.h3-red {
          color: #C23B22;
          background: #fef2f2;
          border-left-color: #C23B22;
        }
        
        .ql-editor h3.h3-orange {
          color: #C27A2E;
          background: #fff7ed;
          border-left-color: #C27A2E;
        }
        
        .ql-editor h3.h3-blue {
          color: #2E86C2;
          background: #eff6ff;
          border-left-color: #2E86C2;
        }
        
        .ql-editor h3.h3-yellow {
          color: #D97706;
          background: #fffbeb;
          border-left-color: #D97706;
        }
        
        /* Callouts en el editor */
        .ql-editor .callout {
          background: #F5F7F5;
          border-left: 6px solid #647863;
          padding: 14px 16px;
          border-radius: 8px;
          margin: 16px 0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }

        .ql-editor .callout.tip { border-left-color: #647863; }        /* Consejo - Verde */
        .ql-editor .callout.important { border-left-color: #C27A2E; }  /* Importante - Naranja */
        .ql-editor .callout.avoid { border-left-color: #C23B22; }      /* Evitar - Rojo */
        .ql-editor .callout.info { border-left-color: #2E86C2; }       /* Info - Azul */

        .ql-editor .callout .title {
          display: block;
          font-weight: 700;
          color: #647863;
          margin-bottom: 4px;
          font-size: 16px;
        }

        /* Colores específicos para títulos de callouts en editor */
        .ql-editor .callout.tip .title { color: #647863; }
        .ql-editor .callout.important .title { color: #C27A2E; }
        .ql-editor .callout.avoid .title { color: #C23B22; }
        .ql-editor .callout.info .title { color: #2E86C2; }

        .ql-editor .callout p {
          margin: 0;
          color: #374151;
          line-height: 1.6;
        }
        
        .ql-editor strong {
          color: #647863;
        }
        
        .ql-editor blockquote {
          background-color: #f0f8f0;
          border-left: 4px solid #647863;
          padding: 1rem;
          margin: 1rem 0;
          font-style: italic;
        }
        
        .custom-toolbar {
          font-family: 'Poppins', sans-serif;
        }
      `}</style>
    </div>
  )
})

RichTextEditor.displayName = 'RichTextEditor'

export default RichTextEditor