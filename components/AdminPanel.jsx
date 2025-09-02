'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Users, Mail, MessageCircle, BookOpen, ShoppingBag, 
  BarChart3, Settings, Eye, CheckCircle, X, Edit, 
  Trash2, Plus, Download, Filter, Search, Calendar,
  TrendingUp, TrendingDown, AlertCircle, Save, Upload,
  Image as ImageIcon, Minus, Star, Clock, ShoppingCart,
  List, FileEdit, FileText, EyeOff
} from 'lucide-react'
import { useAuth } from '@/lib/AuthContext'
import CloudinaryImageUpload from './CloudinaryImageUpload'
import RichTextEditor from './RichTextEditor'
import SimpleProductCreator from './SimpleProductCreator'

const AdminPanel = ({ onClose }) => {
  const { user, token } = useAuth()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  
  // Data state
  const [contactMessages, setContactMessages] = useState([])
  const [newsletterSubscribers, setNewsletterSubscribers] = useState([])
  const [recipes, setRecipes] = useState([])
  const [products, setProducts] = useState([])
  const [services, setServices] = useState([])
  const [orders, setOrders] = useState([])
  const [blogPosts, setBlogPosts] = useState([])
  const [carouselSlides, setCarouselSlides] = useState([])

  // Add state for order modals
  const [showOrderFilter, setShowOrderFilter] = useState(false)
  const [viewingOrder, setViewingOrder] = useState(null)
  const [editingOrder, setEditingOrder] = useState(null)

  // Add state for product preview modal
  const [viewingProduct, setViewingProduct] = useState(null)

  // Add state for message filter modal
  const [showMessageFilter, setShowMessageFilter] = useState(false)

  // Add state for blog newsletter modals
  const [showBlogNewsletter, setShowBlogNewsletter] = useState(false)
  const [selectedBlogPost, setSelectedBlogPost] = useState(null)
  
  // Add state for carousel management
  const [showSlideForm, setShowSlideForm] = useState(false)
  const [editingSlide, setEditingSlide] = useState(null)
  
  // Add state for newsletter modals
  const [showNewsletter, setShowNewsletter] = useState(false)
  const [showNewsletterConfig, setShowNewsletterConfig] = useState(false)
  const [showNewsletterPreview, setShowNewsletterPreview] = useState(false)

  // User management state
  const [users, setUsers] = useState([])
  const [showUserForm, setShowUserForm] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [viewingUser, setViewingUser] = useState(null)
  const [showInviteUser, setShowInviteUser] = useState(false)
  
  // Newsletter search state
  const [newsletterSearchTerm, setNewsletterSearchTerm] = useState('')
  
  // Multiple selection states for bulk operations
  const [selectedOrders, setSelectedOrders] = useState([])
  const [selectedContacts, setSelectedContacts] = useState([])
  const [selectedSubscribers, setSelectedSubscribers] = useState([])
  
  // Orders search state
  const [ordersSearchTerm, setOrdersSearchTerm] = useState('')
  
  // Contacts search state
  const [contactsSearchTerm, setContactsSearchTerm] = useState('')

  // Recipe management state
  const [showRecipeForm, setShowRecipeForm] = useState(false)
  const [editingRecipe, setEditingRecipe] = useState(null)
  const [showRecipePreview, setShowRecipePreview] = useState(false)
  const [previewRecipeData, setPreviewRecipeData] = useState(null)
  const [recipeForm, setRecipeForm] = useState({
    title: '',
    description: '',
    ingredients: [''],
    instructions: [''],
    preparationTime: '',
    difficulty: 'fácil',
    category: '',
    ageGroup: '',
    image: '',
    tags: [],
    servings: 1
  })
  const [uploadingRecipeImage, setUploadingRecipeImage] = useState(false)

  // Add state for product preview modal
  // State for new system
  const [showSimpleProductCreator, setShowSimpleProductCreator] = useState(false)
  const [editingProductData, setEditingProductData] = useState(null)
  
  // Shopify Integration Toggle - Default to TRUE (Shopify mode)
  const [isShopifyMode, setIsShopifyMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('ibardamom_shopify_mode')
      // If no saved preference, default to Shopify mode (true)
      return savedMode !== null ? savedMode === 'true' : true
    }
    return true // Default to Shopify mode
  })
  
  // Removed old productForm and editingProduct states - now using SimpleProductCreator

  // Newsletter form state
  const [newsletterForm, setNewsletterForm] = useState({
    campaignName: '',
    subject: '',
    content: '',
    template: 'default',
    recipients: 'all'
  })
  
  // Handle Shopify mode toggle
  const handleShopifyToggle = () => {
    const newMode = !isShopifyMode
    setIsShopifyMode(newMode)
    localStorage.setItem('ibardamom_shopify_mode', newMode.toString())
    
    // Dispatch event for other components to listen
    window.dispatchEvent(new CustomEvent('shopifyModeChanged', { 
      detail: { isShopifyMode: newMode }
    }))
  }

  useEffect(() => {
    if (user?.role === 'admin' || user?.role === 'editor') {
      loadDashboardData()
    }
  }, [user, token])

  useEffect(() => {
    // Ensure orders is an array before using array methods
    const safeOrdersForCalculation = Array.isArray(orders) ? orders : []
    
    // Recalculate stats whenever data arrays change
    const totalRevenue = safeOrdersForCalculation.reduce((sum, order) => {
      return order.paymentStatus === 'paid' ? sum + order.total : sum
    }, 0)

    const todayOrders = safeOrdersForCalculation.filter(order => {
      const today = new Date().toDateString()
      return new Date(order.createdAt).toDateString() === today
    })

    // Ensure all arrays are valid before using array methods
    const safeContactMessages = Array.isArray(contactMessages) ? contactMessages : []
    const safeNewsletterSubscribers = Array.isArray(newsletterSubscribers) ? newsletterSubscribers : []
    const safeRecipes = Array.isArray(recipes) ? recipes : []
    const safeProducts = Array.isArray(products) ? products : []
    const safeServices = Array.isArray(services) ? services : []
    const safeOrders = Array.isArray(orders) ? orders : []
    const safeTodayOrders = Array.isArray(todayOrders) ? todayOrders : []
    const safeBlogPosts = Array.isArray(blogPosts) ? blogPosts.filter(p => p && typeof p === 'object') : []

    const newStats = {
      totalContacts: safeContactMessages.length,
      unreadContacts: safeContactMessages.filter(m => m.status === 'new').length,
      totalSubscribers: safeNewsletterSubscribers.length,
      activeSubscribers: safeNewsletterSubscribers.filter(s => s.status === 'active').length,
      totalRecipes: safeRecipes.length,
      totalProducts: safeProducts.length,
      activeProducts: safeProducts.filter(p => p.active !== false).length,
      featuredProducts: safeProducts.filter(p => p.featured).length,
      totalServices: safeServices.length,
      activeServices: safeServices.filter(s => s.status === 'published').length,
      draftServices: safeServices.filter(s => s.status === 'draft').length,
      totalOrders: safeOrders.length,
      paidOrders: safeOrders.filter(o => o.paymentStatus === 'paid').length,
      pendingOrders: safeOrders.filter(o => o.paymentStatus === 'pending').length,
      totalRevenue: totalRevenue || 0,
      todayOrders: safeTodayOrders.length,
      totalUsers: 1, // At least the admin user
      totalBlogPosts: safeBlogPosts.length,
      publishedPosts: safeBlogPosts.filter(p => p.published === true || p.status === 'published').length,
      draftPosts: safeBlogPosts.filter(p => p.published === false || p.status === 'draft' || (!p.published && !p.status)).length,
      scheduledPosts: 0
    }
    setStats(newStats)
  }, [contactMessages, newsletterSubscribers, recipes, products, services, orders, blogPosts])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Load all data in parallel
      const [contactRes, newsletterRes, recipesRes, productsRes, servicesRes, ordersRes, blogRes, carouselRes] = await Promise.all([
        fetch('/data-api/contact'),
        fetch('/data-api/newsletter'),
        fetch('/data-api/recipes?showAll=true'), // Admin ve todas las recetas
        fetch('/data-api/products'),
        fetch('/data-api/services'),
        fetch('/data-api/orders'),
        fetch('/data-api/blog'),
        fetch('/data-api/carousel')
      ])

      // Process contact messages
      if (contactRes.ok) {
        const contactData = await contactRes.json()
        console.log('Contact messages loaded:', contactData)
        setContactMessages(contactData.messages || contactData || [])
      } else {
        console.log('Contact API error:', contactRes.status)
      }

      // Process newsletter subscribers  
      if (newsletterRes.ok) {
        const newsletterData = await newsletterRes.json()
        console.log('Newsletter subscribers loaded:', newsletterData)
        setNewsletterSubscribers(newsletterData.subscribers || newsletterData || [])
      } else {
        console.log('Newsletter API error:', newsletterRes.status)
      }

      // Process recipes
      if (recipesRes.ok) {
        const recipesData = await recipesRes.json()
        console.log('Recipes loaded:', recipesData?.length || 0, 'recipes')
        setRecipes(recipesData || [])
      } else {
        console.log('Recipes API error:', recipesRes.status)
      }

      // Process products
      if (productsRes.ok) {
        const productsData = await productsRes.json()
        console.log('Products loaded:', productsData?.length || 0, 'products')
        setProducts(productsData || [])
      } else {
        console.log('Products API error:', productsRes.status)
      }

      // Process services
      if (servicesRes.ok) {
        const servicesData = await servicesRes.json()
        console.log('Services loaded:', servicesData?.length || 0, 'services')
        setServices(servicesData || [])
      } else {
        console.log('Services API error:', servicesRes.status)
      }

      // Process orders
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json()
        console.log('Orders loaded:', ordersData?.length || 0, 'orders')
        setOrders(ordersData || [])
      } else {
        console.log('Orders API error:', ordersRes.status)
      }

      // Process blog posts
      if (blogRes.ok) {
        const blogData = await blogRes.json()
        console.log('Blog posts loaded:', blogData?.posts?.length || 0, 'posts')
        setBlogPosts(blogData.posts || [])
      } else {
        console.log('Blog API error:', blogRes.status)
      }

      // Process carousel slides
      if (carouselRes.ok) {
        const carouselData = await carouselRes.json()
        console.log('Carousel slides loaded:', carouselData?.slides?.length || 0, 'slides')
        setCarouselSlides(carouselData.slides || [])
      } else {
        console.log('Carousel API error:', carouselRes.status)
      }
      
    } catch (error) {
      console.error('Error loading admin data:', error)
    } finally {
      setLoading(false)
    }
  }

  // Bulk operations for orders
  const handleSelectAllOrders = () => {
    const safeOrdersForSelection = Array.isArray(orders) ? orders : []
    const filteredOrders = safeOrdersForSelection.filter(order => 
      order.orderNumber?.toLowerCase().includes(ordersSearchTerm.toLowerCase()) ||
      order.customerInfo?.email?.toLowerCase().includes(ordersSearchTerm.toLowerCase()) ||
      order.customerInfo?.name?.toLowerCase().includes(ordersSearchTerm.toLowerCase()) ||
      order.paymentMethod?.toLowerCase().includes(ordersSearchTerm.toLowerCase())
    )
    
    if (selectedOrders.length === filteredOrders.length) {
      // If all are selected, deselect all
      setSelectedOrders([])
    } else {
      // Select all filtered orders
      setSelectedOrders(filteredOrders.map(order => order.id))
    }
  }

  const handleSelectOrder = (orderId) => {
    setSelectedOrders(prev => 
      prev.includes(orderId)
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    )
  }

  const handleDeleteSelectedOrders = async () => {
    if (selectedOrders.length === 0) {
      alert('No hay pedidos seleccionados para eliminar')
      return
    }

    const confirmMessage = `¿Estás segura de que quieres eliminar ${selectedOrders.length} pedido(s)?\n\nEsta acción no se puede deshacer y eliminará permanentemente:\n- Los datos del pedido\n- La información del cliente\n- El historial de pago\n\n¿Continuar?`
    
    if (window.confirm(confirmMessage)) {
      try {
        // Delete orders one by one (in a real app, you'd do bulk delete)
        let deletedCount = 0
        
        for (const orderId of selectedOrders) {
          const response = await fetch(`/data-api/orders?id=${orderId}`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          })
          
          if (response.ok) {
            deletedCount++
          }
        }
        
        if (deletedCount > 0) {
          // Update local state
          setOrders(prev => prev.filter(order => !selectedOrders.includes(order.id)))
          setSelectedOrders([])
          
          alert(`✅ ${deletedCount} pedido(s) eliminado(s) exitosamente`)
          
          // Reload dashboard data
          loadDashboardData()
        } else {
          alert('❌ Error al eliminar los pedidos')
        }
      } catch (error) {
        console.error('Error deleting orders:', error)
        alert('❌ Error al eliminar los pedidos')
      }
    }
  }

  // Bulk operations for contacts
  const handleSelectAllContacts = () => {
    const filteredContacts = contactMessages.filter(msg =>
      msg.name.toLowerCase().includes(contactsSearchTerm.toLowerCase()) ||
      msg.email.toLowerCase().includes(contactsSearchTerm.toLowerCase()) ||
      msg.subject.toLowerCase().includes(contactsSearchTerm.toLowerCase()) ||
      msg.message.toLowerCase().includes(contactsSearchTerm.toLowerCase())
    )
    
    if (selectedContacts.length === filteredContacts.length) {
      // If all are selected, deselect all
      setSelectedContacts([])
    } else {
      // Select all filtered contacts
      setSelectedContacts(filteredContacts.map(contact => contact.id))
    }
  }

  const handleSelectContact = (contactId) => {
    setSelectedContacts(prev => 
      prev.includes(contactId)
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId]
    )
  }

  const handleDeleteSelectedContacts = async () => {
    if (selectedContacts.length === 0) {
      alert('No hay mensajes seleccionados para eliminar')
      return
    }

    const confirmMessage = `¿Estás segura de que quieres eliminar ${selectedContacts.length} mensaje(s) de contacto?\n\nEsta acción no se puede deshacer y eliminará permanentemente:\n- Los mensajes seleccionados\n- La información de contacto\n- El historial de comunicación\n\n¿Continuar?`
    
    if (window.confirm(confirmMessage)) {
      try {
        // Delete contacts one by one (in a real app, you'd do bulk delete)
        let deletedCount = 0
        let errors = []
        
        for (const contactId of selectedContacts) {
          try {
            console.log(`Intentando eliminar contacto: ${contactId}`)
            
            const response = await fetch(`/data-api/contact?id=${contactId}`, {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
                // Remove auth for now since contact deletion might not require it
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
              }
            })
            
            const result = await response.json()
            console.log(`Response for ${contactId}:`, result)
            
            if (response.ok && result.success) {
              deletedCount++
              console.log(`✅ Contacto ${contactId} eliminado exitosamente`)
            } else {
              errors.push(`${contactId}: ${result.message || 'Error desconocido'}`)
              console.error(`❌ Error eliminando contacto ${contactId}:`, result)
            }
          } catch (contactError) {
            errors.push(`${contactId}: ${contactError.message}`)
            console.error(`❌ Error de red eliminando contacto ${contactId}:`, contactError)
          }
        }
        
        // Show results
        if (deletedCount > 0) {
          // Update local state only for successfully deleted contacts
          const successfullyDeleted = selectedContacts.slice(0, deletedCount)
          setContactMessages(prev => prev.filter(contact => !successfullyDeleted.includes(contact.id)))
          setSelectedContacts([])
          
          let resultMessage = `✅ ${deletedCount} mensaje(s) eliminado(s) exitosamente`
          if (errors.length > 0) {
            resultMessage += `\n\n⚠️ ${errors.length} error(es):\n${errors.join('\n')}`
          }
          
          alert(resultMessage)
          
          // Reload dashboard data
          loadDashboardData()
        } else {
          alert(`❌ No se pudieron eliminar los mensajes\n\nErrores:\n${errors.join('\n')}`)
        }
      } catch (error) {
        console.error('Error general eliminando contactos:', error)
        alert(`❌ Error general al eliminar los mensajes: ${error.message}`)
      }
    }
  }

  // Bulk operations for newsletter subscribers
  const handleSelectAllSubscribers = () => {
    if (selectedSubscribers.length === newsletterSubscribers.length) {
      // If all are selected, deselect all
      setSelectedSubscribers([])
    } else {
      // Select all subscribers
      setSelectedSubscribers(newsletterSubscribers.map(subscriber => subscriber.id || subscriber.email))
    }
  }

  const handleSelectSubscriber = (subscriberId) => {
    setSelectedSubscribers(prev => 
      prev.includes(subscriberId)
        ? prev.filter(id => id !== subscriberId)
        : [...prev, subscriberId]
    )
  }

  const handleDeleteSelectedSubscribers = async () => {
    if (selectedSubscribers.length === 0) {
      alert('No hay suscriptores seleccionados para eliminar')
      return
    }

    const confirmMessage = `¿Estás segura de que quieres eliminar ${selectedSubscribers.length} suscriptor(es) del newsletter?\n\nEsta acción no se puede deshacer y eliminará permanentemente:\n- Los suscriptores seleccionados\n- Su historial de suscripción\n- Sus datos de contacto del newsletter\n\n¿Continuar?`
    
    if (window.confirm(confirmMessage)) {
      try {
        let deletedCount = 0
        let errors = []
        
        for (const subscriberId of selectedSubscribers) {
          try {
            console.log(`Intentando eliminar suscriptor: ${subscriberId}`)
            
            const response = await fetch(`/data-api/newsletter?id=${subscriberId}`, {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
                ...(token ? { 'Authorization': `Bearer ${token}` } : {})
              }
            })
            
            const result = await response.json()
            console.log(`Response for ${subscriberId}:`, result)
            
            if (response.ok && result.success) {
              deletedCount++
              console.log(`✅ Suscriptor ${subscriberId} eliminado exitosamente`)
            } else {
              errors.push(`${subscriberId}: ${result.message || 'Error desconocido'}`)
              console.error(`❌ Error eliminando suscriptor ${subscriberId}:`, result)
            }
          } catch (subscriberError) {
            errors.push(`${subscriberId}: ${subscriberError.message}`)
            console.error(`❌ Error de red eliminando suscriptor ${subscriberId}:`, subscriberError)
          }
        }
        
        // Show results
        if (deletedCount > 0) {
          // Update local state only for successfully deleted subscribers
          const successfullyDeleted = selectedSubscribers.slice(0, deletedCount)
          setNewsletterSubscribers(prev => prev.filter(subscriber => 
            !successfullyDeleted.includes(subscriber.id || subscriber.email)
          ))
          setSelectedSubscribers([])
          
          let resultMessage = `✅ ${deletedCount} suscriptor(es) eliminado(s) exitosamente`
          if (errors.length > 0) {
            resultMessage += `\n\n⚠️ ${errors.length} error(es):\n${errors.join('\n')}`
          }
          
          alert(resultMessage)
          
          // Reload dashboard data
          loadDashboardData()
        } else {
          alert(`❌ No se pudieron eliminar los suscriptores\n\nErrores:\n${errors.join('\n')}`)
        }
      } catch (error) {
        console.error('Error general eliminando suscriptores:', error)
        alert(`❌ Error general al eliminar los suscriptores: ${error.message}`)
      }
    }
  }

  const handleEditRecipe = (recipeId) => {
    const recipe = recipes.find(r => r.id === recipeId)
    if (recipe) {
      // Set the form data with the recipe to edit
      setRecipeForm({
        title: recipe.title || '',
        description: recipe.description || '',
        ingredients: recipe.ingredients || [''],
        instructions: recipe.instructions || [''],
        preparationTime: recipe.preparationTime || '',
        difficulty: recipe.difficulty || 'fácil',
        category: recipe.category || '',
        ageGroup: recipe.ageGroup || '',
        image: recipe.image || '',
        tags: recipe.tags || [],
        servings: recipe.servings || 1
      })
      setEditingRecipe(recipe)
      setShowRecipeForm(true)
    }
  }

  const handleDeleteRecipe = async (recipeId) => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta receta? Esta acción no se puede deshacer.')) {
      return
    }

    try {
      // Use the correct endpoint with the recipe ID in the URL
      const response = await fetch(`/data-api/recipes/${recipeId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        // Remove from local state
        setRecipes(prev => prev.filter(r => r.id !== recipeId))
        alert('✅ Receta eliminada correctamente')
      } else {
        const errorData = await response.json()
        alert(`❌ Error al eliminar la receta: ${errorData.error || 'Error desconocido'}`)
      }
    } catch (error) {
      console.error('Error deleting recipe:', error)
      alert('❌ Error al eliminar la receta')
    }
  }

  // Recipe management functions
  const handleAddRecipe = () => {
    // Reset form for new recipe
    setRecipeForm({
      title: '',
      description: '',
      ingredients: [''],
      instructions: [''],
      preparationTime: '',
      difficulty: 'fácil',
      category: '',
      ageGroup: '',
      image: '',
      tags: [],
      servings: 1
    })
    setEditingRecipe(null)
    setShowRecipeForm(true)
  }

  const handleSaveRecipe = async () => {
    try {
      // Validation
      if (!recipeForm.title.trim()) {
        alert('❌ El título es requerido')
        return
      }
      if (!recipeForm.description.trim()) {
        alert('❌ La descripción es requerida')
        return
      }
      if (!recipeForm.category.trim()) {
        alert('❌ La categoría es requerida')
        return
      }
      if (!recipeForm.ageGroup.trim()) {
        alert('❌ El grupo de edad es requerido')
        return
      }

      // Filter empty ingredients and instructions
      const cleanIngredients = recipeForm.ingredients.filter(ing => ing.trim())
      const cleanInstructions = recipeForm.instructions.filter(inst => inst.trim())

      if (cleanIngredients.length === 0) {
        alert('❌ Debe agregar al menos un ingrediente')
        return
      }
      if (cleanInstructions.length === 0) {
        alert('❌ Debe agregar al menos una instrucción')
        return
      }

      const recipeData = {
        ...recipeForm,
        ingredients: cleanIngredients,
        instructions: cleanInstructions
      }

      let response;
      if (editingRecipe) {
        // Update existing recipe - use PUT with ID in URL
        response = await fetch(`/data-api/recipes/${editingRecipe.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(recipeData)
        })
      } else {
        // Create new recipe - use POST
        response = await fetch('/data-api/recipes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(recipeData)
        })
      }

      if (response.ok) {
        const result = await response.json()
        
        if (editingRecipe) {
          // Update existing recipe
          setRecipes(prev => prev.map(r => 
            r.id === editingRecipe.id ? { ...r, ...recipeData, id: editingRecipe.id } : r
          ))
          alert('✅ Receta actualizada correctamente')
        } else {
          // Add new recipe
          const newRecipe = { ...recipeData, id: result.id || Date.now().toString() }
          setRecipes(prev => [newRecipe, ...prev])
          alert('✅ Receta creada correctamente')
        }
        
        setShowRecipeForm(false)
        setEditingRecipe(null)
      } else {
        const errorData = await response.json()
        alert(`❌ Error al guardar la receta: ${errorData.error || 'Error desconocido'}`)
      }
    } catch (error) {
      console.error('Error saving recipe:', error)
      alert('❌ Error al guardar la receta')
    }
  }

  const updateRecipeFormField = (field, value) => {
    setRecipeForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const addIngredient = () => {
    setRecipeForm(prev => ({
      ...prev,
      ingredients: [...prev.ingredients, '']
    }))
  }

  const removeIngredient = (index) => {
    setRecipeForm(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index)
    }))
  }

  const updateIngredient = (index, value) => {
    setRecipeForm(prev => ({
      ...prev,
      ingredients: prev.ingredients.map((ing, i) => i === index ? value : ing)
    }))
  }

  const addInstruction = () => {
    setRecipeForm(prev => ({
      ...prev,
      instructions: [...prev.instructions, '']
    }))
  }

  const removeInstruction = (index) => {
    setRecipeForm(prev => ({
      ...prev,
      instructions: prev.instructions.filter((_, i) => i !== index)
    }))
  }

  const updateInstruction = (index, value) => {
    setRecipeForm(prev => ({
      ...prev,
      instructions: prev.instructions.map((inst, i) => i === index ? value : inst)
    }))
  }

  // Recipe image upload handler with Cloudinary
  const handleRecipeImageUpload = (imageData) => {
    if (imageData) {
      setRecipeForm(prev => ({
        ...prev,
        image: imageData.url,
        imagePublicId: imageData.publicId
      }))
      setUploadingRecipeImage(false)
    } else {
      setRecipeForm(prev => ({
        ...prev,
        image: '',
        imagePublicId: ''
      }))
    }
  }

  // Recipe preview handler
  const handleRecipePreview = () => {
    // Validate basic required fields before preview
    if (!recipeForm.title.trim()) {
      alert('❌ El título es requerido para la vista previa')
      return
    }
    if (!recipeForm.description.trim()) {
      alert('❌ La descripción es requerida para la vista previa')
      return
    }

    // Filter empty ingredients and instructions for preview
    const cleanIngredients = recipeForm.ingredients.filter(ing => ing.trim())
    const cleanInstructions = recipeForm.instructions.filter(inst => inst.trim())

    if (cleanIngredients.length === 0) {
      alert('❌ Debe agregar al menos un ingrediente para la vista previa')
      return
    }
    if (cleanInstructions.length === 0) {
      alert('❌ Debe agregar al menos una instrucción para la vista previa')
      return
    }

    // Prepare preview data
    const previewData = {
      ...recipeForm,
      ingredients: cleanIngredients,
      instructions: cleanInstructions,
      id: editingRecipe?.id || 'preview-' + Date.now(),
      createdAt: editingRecipe?.createdAt || new Date().toISOString()
    }

    setPreviewRecipeData(previewData)
    setShowRecipePreview(true)
  }

  // Newsletter management functions
  const handleExportNewsletter = () => {
    if (newsletterSubscribers.length === 0) {
      alert('No hay suscriptores para exportar')
      return
    }
    
    // Create CSV content
    const csvContent = [
      'Email,Fecha de Suscripción,Estado',
      ...newsletterSubscribers.map(subscriber => 
        `${subscriber.email},${new Date(subscriber.createdAt).toLocaleDateString()},${subscriber.status || 'active'}`
      )
    ].join('\n')
    
    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `newsletter_subscribers_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
    
    alert(`✅ CSV exportado con ${newsletterSubscribers.length} suscriptores`)
  }

  const handleNewNewsletter = () => {
    setShowNewsletter(true)
  }

  const handleNewsletterAction = (action, subscriberId = null) => {
    switch(action) {
      case 'export':
        handleExportNewsletter()
        break
      case 'new':
        handleNewNewsletter()
        break
      case 'activate':
        alert(`✅ Suscriptor activado\nFuncionalidad para cambiar estado a "activo"`)
        break
      case 'deactivate':
        alert(`✅ Suscriptor desactivado\nFuncionalidad para cambiar estado a "inactivo"`)
        break
      case 'config':
        setShowNewsletterConfig(true)
        break
      default:
        alert('Acción no reconocida')
    }
  }

  // Blog newsletter function
  const handleSendBlogArticle = async (blogPost, customSubject, recipientCount) => {
    try {
      console.log('🚀 Sending blog article as newsletter...')
      console.log('📧 Blog post:', blogPost.title)
      console.log('📧 Custom subject:', customSubject)
      console.log('📧 Recipients:', recipientCount || 'all')
      
      const response = await fetch('/data-api/newsletter/send-blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          blogPostId: blogPost.id,
          customSubject: customSubject,
          recipientCount: recipientCount
        })
      })
      
      const result = await response.json()
      
      if (response.ok && result.success) {
        const campaign = result.campaign
        console.log('✅ Blog newsletter sent successfully!')
        
        alert(`✅ ¡Artículo enviado exitosamente como newsletter!
        
📖 Artículo: "${campaign.blogPostTitle}"
👥 Enviado a: ${campaign.recipientCount} suscriptores
✅ Exitosos: ${campaign.successfulSends}
❌ Fallidos: ${campaign.failedSends}
📊 Estado: ${campaign.status}

¡Los suscriptores recibirán el artículo en sus emails!`)
        
        setShowBlogNewsletter(false)
        setSelectedBlogPost(null)
        
      } else {
        console.error('❌ Blog newsletter sending failed:', result)
        alert(`❌ Error al enviar artículo: ${result.message || 'Error desconocido'}`)
      }
      
    } catch (error) {
      console.error('❌ Error sending blog newsletter:', error)
      alert(`❌ Error al enviar artículo: ${error.message}`)
    }
  }

  // Newsletter form handlers
  const handleNewsletterFormChange = (field, value) => {
    setNewsletterForm(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleNewsletterPreview = () => {
    // Get form data
    const campaignName = document.querySelector('input[placeholder*="Newsletter Semanal"]')?.value || ''
    const subject = document.querySelector('input[placeholder*="Nuevas recetas BLW"]')?.value || ''
    const recipients = document.querySelector('input[name="recipients"]:checked')?.value || 'all'
    const template = document.querySelector('select')?.value || 'default'
    
    if (!campaignName.trim()) {
      alert('❌ Por favor ingresa un nombre para la campaña')
      return
    }
    
    if (!subject.trim()) {
      alert('❌ Por favor ingresa un asunto para el email')
      return
    }
    
    if (!newsletterContent.trim()) {
      alert('❌ Por favor ingresa contenido para el newsletter')
      return
    }

    // Update form state
    setNewsletterForm({
      campaignName,
      subject,
      content: newsletterContent,
      template,
      recipients
    })
    
    // Show preview modal
    setShowNewsletterPreview(true)
  }

  const handleCreateCampaign = async () => {
    // Get form data
    const campaignName = document.querySelector('input[placeholder*="Newsletter Semanal"]')?.value || ''
    const subject = document.querySelector('input[placeholder*="Nuevas recetas BLW"]')?.value || ''
    const recipients = document.querySelector('input[name="recipients"]:checked')?.value || 'all'
    const template = document.querySelector('select')?.value || 'default'
    const scheduleType = document.querySelector('select option:checked')?.textContent?.includes('ahora') ? 'now' : 'schedule'
    const scheduleDate = document.querySelector('input[type="datetime-local"]')?.value || ''
    
    if (!campaignName.trim()) {
      alert('❌ Por favor ingresa un nombre para la campaña')
      return
    }
    
    if (!subject.trim()) {
      alert('❌ Por favor ingresa un asunto para el email')
      return
    }
    
    // Get newsletter content
    const contentTextarea = document.querySelector('textarea[placeholder*="newsletter"]')
    let newsletterContent = contentTextarea?.value || ''
    
    if (!newsletterContent.trim()) {
      alert('❌ Por favor escribe el contenido del newsletter')
      return
    }
    
    if (scheduleType === 'schedule' && !scheduleDate) {
      alert('❌ Por favor selecciona una fecha para programar el envío')
      return
    }
    
    try {
      // Show loading state
      const sendButton = document.querySelector('button[onclick*="handleCreateCampaign"]')
      const originalText = sendButton?.textContent
      if (sendButton) {
        sendButton.textContent = 'Enviando...'
        sendButton.disabled = true
      }
      
      console.log('🚀 Creating newsletter campaign...')
      console.log('📧 Subject:', subject)
      console.log('📧 Recipients:', recipients)
      console.log('📧 Content length:', newsletterContent.length)
      
      // Prepare campaign data for SendGrid API
      const campaignData = {
        subject: subject,
        content: newsletterContent,
        preview: `Newsletter: ${campaignName}`,
        recipientCount: recipients === 'all' ? undefined : parseInt(recipients)
      }
      
      // Send newsletter via SendGrid API
      const response = await fetch('/data-api/newsletter/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(campaignData)
      })
      
      const result = await response.json()
      
      if (response.ok && result.success) {
        const campaign = result.campaign
        console.log('✅ Newsletter campaign sent successfully!')
        console.log('📧 Campaign details:', campaign)
        
        // Show success message with details
        alert(`✅ ¡Newsletter enviado exitosamente!
        
📧 Campaña: ${campaignName}
👥 Enviado a: ${campaign.recipientCount} suscriptores
✅ Exitosos: ${campaign.successfulSends}
❌ Fallidos: ${campaign.failedSends}
📊 Estado: ${campaign.status}

¡Los suscriptores recibirán el newsletter en sus emails!`)
        
        // Reset form
        document.querySelector('input[placeholder*="Newsletter Semanal"]').value = ''
        document.querySelector('input[placeholder*="Nuevas recetas BLW"]').value = ''
        if (contentTextarea) contentTextarea.value = ''
        
        // Close modals
        setNewsletterForm({
          campaignName: '',
          subject: '',
          content: '',
          template: '',
          recipients: 'all'
        })
        setNewsletterContent('')
        setNewsletterImages([])
        setShowNewsletter(false)
        setShowNewsletterPreview(false)
        
      } else {
        console.error('❌ Newsletter sending failed:', result)
        alert(`❌ Error al enviar newsletter: ${result.message || 'Error desconocido'}`)
      }
      
    } catch (error) {
      console.error('❌ Error creating campaign:', error)
      alert(`❌ Error al crear la campaña: ${error.message}`)
    } finally {
      // Restore button state
      const sendButton = document.querySelector('button[onclick*="handleCreateCampaign"]')
      if (sendButton) {
        sendButton.textContent = originalText || 'Crear Campaña'
        sendButton.disabled = false
      }
    }
  }

  // Messages management functions
  const handleMessageAction = (action, messageId = null) => {
    switch(action) {
      case 'filter':
        setShowMessageFilter(true)
        break
      case 'export':
        if (contactMessages.length === 0) {
          alert('No hay mensajes para exportar')
          return
        }
        // Create CSV content
        const csvContent = [
          'Nombre,Email,Mensaje,Estado,Fecha',
          ...contactMessages.map(msg => 
            `"${msg.name}","${msg.email}","${msg.message}","${msg.status || 'new'}","${new Date(msg.createdAt).toLocaleDateString()}"`
          )
        ].join('\n')
        
        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `mensajes_contacto_${new Date().toISOString().split('T')[0]}.csv`
        a.click()
        window.URL.revokeObjectURL(url)
        
        alert(`✅ CSV exportado con ${contactMessages.length} mensajes`)
        break
      case 'markUnread':
        if (messageId) {
          // Update message status to 'new'
          setContactMessages(prev => 
            prev.map(msg => 
              msg.id === messageId ? {...msg, status: 'new'} : msg
            )
          )
          alert('✅ Mensaje marcado como no leído')
        }
        break
      case 'markRead':
        if (messageId) {
          // Update message status to 'read'
          setContactMessages(prev => 
            prev.map(msg => 
              msg.id === messageId ? {...msg, status: 'read'} : msg
            )
          )
          alert('✅ Mensaje marcado como leído')
        }
        break
      case 'delete':
        if (messageId) {
          if (confirm('¿Estás seguro de que deseas eliminar este mensaje? Esta acción no se puede deshacer.')) {
            // Remove message from the list
            setContactMessages(prev => 
              prev.filter(msg => msg.id !== messageId)
            )
            alert('✅ Mensaje eliminado correctamente')
          }
        }
        break
      default:
        alert('Acción no reconocida')
    }
  }

  // Helper function for marking messages as read
  const markContactAsRead = (messageId) => {
    handleMessageAction('markRead', messageId)
  }

  // User management functions
  const handleUserAction = (action, userId = null) => {
    switch(action) {
      case 'new':
        setEditingUser(null)
        setShowUserForm(true)
        break
      case 'invite':
        setShowInviteUser(true)
        break
      case 'view':
        if (userId === 'admin') {
          setViewingUser({
            id: 'admin',
            email: 'admin@ibardamom.com',
            name: 'Administrador',
            role: 'Administrador', 
            status: 'Activo',
            lastAccess: 'Hoy',
            permissions: ['Gestión de productos', 'Gestión de pedidos', 'Gestión de usuarios', 'Configuración del sistema']
          })
        } else {
          // In a real app, fetch user data by ID
          setViewingUser({
            id: userId,
            email: `user${userId}@example.com`,
            name: `Usuario ${userId}`,
            role: 'Usuario',
            status: 'Activo'
          })
        }
        break
      case 'edit':
        if (userId === 'admin') {
          setEditingUser({
            id: 'admin',
            email: 'admin@ibardamom.com',
            name: 'Administrador',
            role: 'Administrador'
          })
        } else {
          setEditingUser({
            id: userId,
            email: `user${userId}@example.com`,
            name: `Usuario ${userId}`,
            role: 'Usuario'
          })
        }
        setShowUserForm(true)
        break
    }
  }

  // Orders management functions  
  const handleOrderAction = (action, orderId = null) => {
    switch(action) {
      case 'filter':
        setShowOrderFilter(true)
        break
      case 'export':
        if (orders.length === 0) {
          alert('No hay pedidos para exportar')
          return
        }
        // Create CSV content
        const safeOrdersForCSV = Array.isArray(orders) ? orders : []
        const csvContent = [
          'Número Pedido,Cliente,Email,Total,Estado Pago,Estado Pedido,Fecha',
          ...safeOrdersForCSV.map(order => 
            `"${order.orderNumber}","${order.customerInfo?.name || ''}","${order.customerInfo?.email || ''}","$${order.total || 0}","${order.paymentStatus}","${order.status}","${new Date(order.createdAt).toLocaleDateString()}"`
          )
        ].join('\n')
        
        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `pedidos_${new Date().toISOString().split('T')[0]}.csv`
        a.click()
        window.URL.revokeObjectURL(url)
        
        alert(`✅ CSV exportado con ${orders.length} pedidos`)
        break
      case 'view':
        if (orderId) {
          const order = orders.find(o => o.id === orderId)
          if (order) {
            setViewingOrder(order)
          }
        }
        break
      case 'edit':
        if (orderId) {
          const order = orders.find(o => o.id === orderId)
          if (order) {
            setEditingOrder(order)
          }
        }
        break
      case 'markPaid':
        if (orderId) {
          if (confirm('¿Confirmas que el pago ha sido recibido? Esta acción enviará automáticamente el correo con los links de descarga.')) {
            // Update order status to paid
            setOrders(prevOrders => {
              const safePrevOrders = Array.isArray(prevOrders) ? prevOrders : []
              return safePrevOrders.map(order => 
                order.id === orderId 
                  ? { ...order, paymentStatus: 'paid', status: 'confirmed' }
                  : order
              )
            })
            
            // Send payment confirmation and download links
            const order = orders.find(o => o.id === orderId)
            if (order) {
              // Send payment confirmed email
              fetch('/api/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  type: 'payment_confirmed',
                  orderData: order
                })
              }).then(() => {
                // Send download links
                return fetch('/api/send-email', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    type: 'download_links',
                    orderData: order
                  })
                })
              }).then(() => {
                console.log('✅ Emails sent for manual payment confirmation')
              }).catch(error => {
                console.error('Error sending emails:', error)
              })
            }
            
            alert('✅ Pago confirmado. Se han enviado automáticamente los correos de confirmación y enlaces de descarga.')
          }
        }
        break
      default:
        alert('Acción no reconocida')
    }
  }

  // Product management functions
  // Crear nuevo producto
  const handleAddProduct = () => {
    setEditingProductData(null) // Null means creating new
    setShowSimpleProductCreator(true)
  }

  const handleEditProduct = (productId) => {
    const product = products.find(p => p.id === productId)
    if (product) {
      setEditingProductData(product)
      setShowSimpleProductCreator(true)
    }
  }

  // Removed old handleSaveProduct and handleCancelEdit - now using SimpleProductCreator

  // Product Preview Modal Component
  const ProductPreviewModal = () => (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[10000] p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-2xl font-poppins font-bold text-[#647863]">
              Vista Previa del Producto
            </h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setViewingProduct(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Product Image */}
            <div>
              {viewingProduct.images && viewingProduct.images.length > 0 ? (
                <img
                  src={viewingProduct.images[0]}
                  alt={viewingProduct.name}
                  className="w-full h-64 object-cover rounded-lg border"
                />
              ) : (
                <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center border">
                  <div className="text-center">
                    <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500">Sin imagen</p>
                  </div>
                </div>
              )}
              
              {/* Additional images */}
              {viewingProduct.images && viewingProduct.images.length > 1 && (
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {viewingProduct.images.slice(1, 5).map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`${viewingProduct.name} ${index + 2}`}
                      className="w-full h-16 object-cover rounded border"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-poppins font-semibold text-[#647863] mb-2">
                  {viewingProduct.name}
                </h3>
                <div className="text-3xl font-bold text-[#E9A178] mb-2">
                  ${viewingProduct.price} {viewingProduct.currency || 'USD'}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge className={viewingProduct.active !== false ? 'bg-[#E9A178] text-white' : 'bg-red-100 text-red-800'}>
                  {viewingProduct.active !== false ? 'Activo' : 'Inactivo'}
                </Badge>
                <Badge variant="outline">
                  {viewingProduct.category}
                </Badge>
                {viewingProduct.featured && (
                  <Badge className="bg-[#647863] text-white">
                    Destacado
                  </Badge>
                )}
              </div>

              <div>
                <h4 className="font-semibold text-[#647863] mb-2">Descripción:</h4>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {viewingProduct.description || 'Sin descripción'}
                </p>
              </div>

              {/* Variants */}
              {viewingProduct.variants && viewingProduct.variants.length > 0 && (
                <div>
                  <h4 className="font-semibold text-[#647863] mb-2">Variaciones:</h4>
                  {viewingProduct.variants.map((variant, index) => (
                    <div key={index} className="mb-2">
                      <p className="font-medium text-sm">{variant.name}:</p>
                      <p className="text-sm text-gray-600">
                        {variant.options?.join(', ') || 'Sin opciones'}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-4 border-t">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Tipo:</p>
                    <p className="font-medium">{viewingProduct.productType || 'Digital'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">ID:</p>
                    <p className="font-medium font-mono text-xs">{viewingProduct.id}</p>
                  </div>
                </div>
              </div>

              <div className="flex space-x-2 pt-4">
                <Button 
                  onClick={() => {
                    setViewingProduct(null)
                    handleEditProduct(viewingProduct.id)
                  }}
                  className="bg-[#647863] hover:bg-[#647863]/90"
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Editar Producto
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => setViewingProduct(null)}
                >
                  Cerrar
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )

  const UsersTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-poppins font-bold text-[#647863]">
          Gestión de Usuarios
        </h2>
        <Button className="bg-[#647863]" onClick={() => handleUserAction('new')}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Usuario
        </Button>
      </div>

      {/* Users Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-[#647863]/20">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-[#647863]">
              {stats.totalUsers || 1}
            </div>
            <p className="text-sm text-[#5C5C5C]">Total Usuarios</p>
          </CardContent>
        </Card>
        <Card className="border-green-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">
              1
            </div>
            <p className="text-sm text-[#5C5C5C]">Administradores</p>
          </CardContent>
        </Card>
        <Card className="border-blue-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">
              0
            </div>
            <p className="text-sm text-[#5C5C5C]">Usuarios Normales</p>
          </CardContent>
        </Card>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-poppins text-[#647863]">
            Lista de Usuarios
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Admin User */}
            <Card className="border-l-4 border-[#647863]">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-[#647863] rounded-full flex items-center justify-center">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-poppins font-semibold text-[#647863]">
                        Administrador
                      </h3>
                      <p className="text-sm text-[#5C5C5C]">admin@ibardamom.com</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge className="bg-[#647863] text-white">
                          Admin
                        </Badge>
                        <Badge className="bg-[#E9A178] text-white">
                          Activo
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <p className="text-xs text-[#5C5C5C]">
                      Último acceso: Hoy
                    </p>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleUserAction('view', 'admin')}>
                        <Eye className="mr-1 h-4 w-4" />
                        Ver
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleUserAction('edit', 'admin')}>
                        <Edit className="mr-1 h-4 w-4" />
                        Editar
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Empty state for other users */}
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <Users className="h-12 w-12 text-[#647863]/50 mx-auto mb-4" />
              <h3 className="text-lg font-poppins font-bold text-[#647863] mb-2">
                No hay usuarios adicionales
              </h3>
              <p className="text-[#5C5C5C] font-nunito mb-4">
                Los nuevos usuarios registrados aparecerán aquí.
              </p>
              <Button variant="outline" className="border-[#647863] text-[#647863]" onClick={() => handleUserAction('invite')}>
                <Plus className="mr-2 h-4 w-4" />
                Invitar Usuario
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  // Create test order for demonstration
  const createTestOrder = async () => {
    try {
      const testOrder = {
        customerInfo: {
          name: 'María José Pérez',
          email: 'maria.perez@ejemplo.com',
          phone: '+507 6789-1234',
          address: 'Calle 50, Edificio Ocean Business Plaza',
          city: 'Ciudad de Panamá'
        },
        items: [
          {
            name: 'Ebook Completo de Alimentación Complementaria',
            quantity: 1,
            price: 25.00
          }
        ],
        subtotal: 25.00,
        shipping: 0.00,
        tax: 0.00,
        total: 25.00,
        paymentMethod: 'paypal',
        notes: 'Pedido de prueba para demostración del admin panel'
      }

      const response = await fetch('/data-api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(testOrder)
      })

      if (response.ok) {
        const newOrder = await response.json()
        setOrders(prev => [newOrder, ...prev])
        alert('Venta de prueba creada exitosamente')
        loadDashboardData() // Reload to update stats
      } else {
        throw new Error('Error al crear la venta de prueba')
      }
    } catch (error) {
      console.error('Error creating test order:', error)
      alert('Error al crear la venta de prueba')
    }
  }

  // Removed old image handling functions - now using SimpleProductCreator

  // Variants handling functions
  const addVariant = () => {
    const newVariant = {
      id: Date.now(),
      name: '',
      options: [''],
      prices: {}
    }
    setProductForm(prev => ({
      ...prev,
      variants: [...prev.variants, newVariant]
    }))
  }

  const updateVariant = (variantIndex, field, value) => {
    setProductForm(prev => ({
      ...prev,
      variants: prev.variants.map((variant, index) => 
        index === variantIndex ? { ...variant, [field]: value } : variant
      )
    }))
  }

  const addVariantOption = (variantIndex) => {
    setProductForm(prev => ({
      ...prev,
      variants: prev.variants.map((variant, index) => 
        index === variantIndex 
          ? { ...variant, options: [...variant.options, ''] }
          : variant
      )
    }))
  }

  const updateVariantOption = (variantIndex, optionIndex, value) => {
    setProductForm(prev => ({
      ...prev,
      variants: prev.variants.map((variant, vIndex) => 
        vIndex === variantIndex 
          ? { 
              ...variant, 
              options: variant.options.map((option, oIndex) => 
                oIndex === optionIndex ? value : option
              )
            }
          : variant
      )
    }))
  }

  const removeVariant = (variantIndex) => {
    setProductForm(prev => ({
      ...prev,
      variants: prev.variants.filter((_, index) => index !== variantIndex)
    }))
  }

  const removeVariantOption = (variantIndex, optionIndex) => {
    setProductForm(prev => ({
      ...prev,
      variants: prev.variants.map((variant, vIndex) => 
        vIndex === variantIndex 
          ? { 
              ...variant, 
              options: variant.options.filter((_, oIndex) => oIndex !== optionIndex)
            }
          : variant
      )
    }))
  }

  const handleViewProduct = (productId) => {
    const product = products.find(p => p.id === productId)
    if (product) {
      setViewingProduct(product)
    }
  }

  const handleDeleteProduct = async (productId) => {
    const product = products.find(p => p.id === productId)
    if (!product) {
      alert('Producto no encontrado')
      return
    }

    if (window.confirm(`¿Estás segura de que quieres eliminar el producto "${product.name}"?\n\nEsta acción no se puede deshacer y afectará:\n- La tienda online\n- Pedidos relacionados\n- Enlaces externos`)) {
      try {
        const response = await fetch(`/data-api/products?id=${productId}`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        })

        if (response.ok) {
          // Remove from local state
          setProducts(prev => prev.filter(product => product.id !== productId))
          alert(`Producto "${product.name}" eliminado exitosamente`)
          
          // Reload data to refresh stats
          loadDashboardData()
        } else {
          const error = await response.text()
          throw new Error(error || 'Error al eliminar el producto')
        }
      } catch (error) {
        console.error('Error deleting product:', error)
        alert(`Error al eliminar el producto: ${error.message}`)
      }
    }
  }

  const DashboardTab = () => {
    // Ensure orders is an array before using array methods
    const safeOrdersForDashboard = Array.isArray(orders) ? orders : []
    
    // Calculate profit metrics from orders
    const paidOrders = safeOrdersForDashboard.filter(o => o.paymentStatus === 'paid');
    const totalRevenue = paidOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const totalCosts = paidOrders.reduce((sum, order) => sum + (order.totalCost || 0), 0);
    const totalProfit = totalRevenue - totalCosts;
    const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100) : 0;

    // Today's metrics
    const today = new Date().toDateString();
    const todayOrders = paidOrders.filter(order => new Date(order.createdAt).toDateString() === today);
    const todayRevenue = todayOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const todayProfit = todayOrders.reduce((sum, order) => sum + (order.totalProfit || 0), 0);

    // This week's metrics
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekOrders = paidOrders.filter(order => new Date(order.createdAt) >= weekAgo);
    const weekRevenue = weekOrders.reduce((sum, order) => sum + (order.total || 0), 0);
    const weekProfit = weekOrders.reduce((sum, order) => sum + (order.totalProfit || 0), 0);

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-poppins font-bold text-[#647863] mb-4">
            Dashboard de @ibardamom
          </h2>
          <p className="text-[#5C5C5C] font-nunito">
            Resumen de ventas, ganancias y métricas de tu negocio
          </p>
        </div>

        {/* Key Metrics - Shopify Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Revenue */}
          <Card className="border-green-200 bg-green-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-green-700 flex items-center">
                <TrendingUp className="mr-2 h-4 w-4" />
                Ventas Totales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-poppins font-bold text-green-800">
                ${totalRevenue.toFixed(2)}
              </div>
              <p className="text-xs text-green-600">
                {paidOrders.length} pedidos completados
              </p>
            </CardContent>
          </Card>

          {/* Total Costs */}
          <Card className="border-red-200 bg-red-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-red-700 flex items-center">
                <TrendingDown className="mr-2 h-4 w-4" />
                Costos Totales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-poppins font-bold text-red-800">
                ${totalCosts.toFixed(2)}
              </div>
              <p className="text-xs text-red-600">
                Costo de productos vendidos
              </p>
            </CardContent>
          </Card>

          {/* Total Profit */}
          <Card className="border-[#E9A178]/40 bg-[#E9A178]/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-[#B8734C] flex items-center">
                <BarChart3 className="mr-2 h-4 w-4" />
                Ganancia Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-poppins font-bold text-[#B8734C]">
                ${totalProfit.toFixed(2)}
              </div>
              <p className="text-xs text-[#B8734C]">
                {profitMargin.toFixed(1)}% margen de ganancia
              </p>
            </CardContent>
          </Card>

          {/* Average Order Value */}
          <Card className="border-[#647863]/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-[#647863] flex items-center">
                <ShoppingCart className="mr-2 h-4 w-4" />
                Valor Promedio
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-poppins font-bold text-[#647863]">
                ${paidOrders.length > 0 ? (totalRevenue / paidOrders.length).toFixed(2) : '0.00'}
              </div>
              <p className="text-xs text-[#5C5C5C]">
                Por pedido
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Period Metrics */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-poppins text-[#647863]">Hoy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-[#5C5C5C]">Ventas:</span>
                <span className="font-semibold text-green-600">${todayRevenue.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-[#5C5C5C]">Ganancia:</span>
                <span className="font-semibold text-[#E9A178]">${todayProfit.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-[#5C5C5C]">Pedidos:</span>
                <span className="font-semibold text-[#647863]">{todayOrders.length}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-poppins text-[#647863]">Esta Semana</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-[#5C5C5C]">Ventas:</span>
                <span className="font-semibold text-green-600">${weekRevenue.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-[#5C5C5C]">Ganancia:</span>
                <span className="font-semibold text-[#E9A178]">${weekProfit.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-[#5C5C5C]">Pedidos:</span>
                <span className="font-semibold text-[#647863]">{weekOrders.length}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-poppins text-[#647863]">Todo el Tiempo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-[#5C5C5C]">Ventas:</span>
                <span className="font-semibold text-green-600">${totalRevenue.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-[#5C5C5C]">Ganancia:</span>
                <span className="font-semibold text-[#E9A178]">${totalProfit.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-[#5C5C5C]">Pedidos:</span>
                <span className="font-semibold text-[#647863]">{paidOrders.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Card className="border-[#647863]/20 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('messages')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-[#5C5C5C] flex items-center">
                <MessageCircle className="mr-2 h-4 w-4" />
                Mensajes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-poppins font-bold text-[#647863]">
                {stats.totalContacts || 0}
              </div>
              <p className="text-xs text-[#5C5C5C]">
                {stats.unreadContacts || 0} sin leer
              </p>
            </CardContent>
          </Card>

          <Card className="border-[#647863]/20 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('newsletter')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-[#5C5C5C] flex items-center">
                <Mail className="mr-2 h-4 w-4" />
                Suscriptores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-poppins font-bold text-[#647863]">
                {stats.activeSubscribers || 0}
              </div>
              <p className="text-xs text-[#5C5C5C]">
                {stats.totalSubscribers || 0} total
              </p>
            </CardContent>
          </Card>

          <Card className="border-[#647863]/20 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('recipes')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-[#5C5C5C] flex items-center">
                <BookOpen className="mr-2 h-4 w-4" />
                Recetas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-poppins font-bold text-[#647863]">
                {stats.totalRecipes || 0}
              </div>
              <p className="text-xs text-[#5C5C5C]">
                Publicadas
              </p>
            </CardContent>
          </Card>

          <Card className="border-[#647863]/20 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('products')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-[#5C5C5C] flex items-center">
                <ShoppingBag className="mr-2 h-4 w-4" />
                Productos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-poppins font-bold text-[#647863]">
                {stats.activeProducts || 0}
              </div>
              <p className="text-xs text-[#5C5C5C]">
                {stats.totalProducts || 0} total
              </p>
            </CardContent>
          </Card>

          <Card className="border-green-200 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('services')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-[#5C5C5C] flex items-center">
                <Clock className="mr-2 h-4 w-4" />
                Servicios
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-poppins font-bold text-green-600">
                {stats.activeServices || 0}
              </div>
              <p className="text-xs text-[#5C5C5C]">
                {stats.totalServices || 0} total
              </p>
            </CardContent>
          </Card>

          <Card className="border-[#647863]/20 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('orders')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-[#5C5C5C] flex items-center">
                <Users className="mr-2 h-4 w-4" />
                Pedidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-poppins font-bold text-[#647863]">
                {stats.totalOrders || 0}
              </div>
              <p className="text-xs text-[#5C5C5C]">
                {stats.pendingOrders || 0} pendientes
              </p>
            </CardContent>
          </Card>

          <Card className="border-[#647863]/20 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('blog')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-[#5C5C5C] flex items-center">
                <Edit className="mr-2 h-4 w-4" />
                Blog
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-poppins font-bold text-[#647863]">
                {stats.totalBlogPosts || 0}
              </div>
              <p className="text-xs text-[#5C5C5C]">
                Artículos
              </p>
            </CardContent>
          </Card>
          
          <Card className="border-orange-200 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('settings')}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-nunito text-[#5C5C5C] flex items-center">
                <Settings className="mr-2 h-4 w-4" />
                Configuración
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm font-poppins font-bold text-orange-600">
                {isShopifyMode ? 'Shopify' : 'Emergent'}
              </div>
              <p className="text-xs text-[#5C5C5C]">
                Sistema activo
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Test Data Button */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-poppins font-semibold text-blue-800 mb-2">
                  Datos de Prueba
                </h3>
                <p className="text-sm text-blue-600">
                  Crea una venta de prueba para ver las métricas en acción
                </p>
              </div>
              <Button 
                onClick={createTestOrder}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Crear Venta de Prueba
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('messages')}>
            <CardHeader>
              <CardTitle className="text-lg font-poppins text-[#647863] flex items-center justify-between">
                Mensajes Recientes
                <MessageCircle className="h-5 w-5 text-[#647863]/60" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {contactMessages.slice(0, 3).map(message => (
                  <div key={message.id} className="flex items-start justify-between p-3 bg-[#F8F5F1] rounded-lg">
                    <div className="flex-1 min-w-0 mr-3">
                      <p className="font-nunito font-semibold text-sm text-[#647863] truncate">
                        {message.name}
                      </p>
                      <p className="text-xs text-[#5C5C5C] line-clamp-2 break-words">
                        {message.message}
                      </p>
                    </div>
                    <Badge 
                      variant={message.status === 'new' ? 'default' : 'secondary'}
                      className={`${message.status === 'new' ? 'bg-[#E9A178] text-white' : ''} flex-shrink-0`}
                    >
                      {message.status === 'new' ? 'Nuevo' : 'Leído'}
                    </Badge>
                  </div>
                ))}
                {contactMessages.length === 0 && (
                  <p className="text-center text-[#5C5C5C] py-4">No hay mensajes recientes</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setActiveTab('orders')}>
            <CardHeader>
              <CardTitle className="text-lg font-poppins text-[#647863] flex items-center justify-between">
                Pedidos Recientes
                <ShoppingCart className="h-5 w-5 text-[#647863]/60" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(Array.isArray(orders) ? orders : []).slice(0, 3).map(order => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-[#F8F5F1] rounded-lg">
                    <div className="flex-1">
                      <p className="font-nunito font-semibold text-sm text-[#647863]">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#5C5C5C]">
                        {order.customerInfo.name} - ${order.total.toFixed(2)}
                      </p>
                      {order.totalProfit > 0 && (
                        <p className="text-xs text-[#E9A178] font-medium">
                          Ganancia: ${order.totalProfit.toFixed(2)}
                        </p>
                      )}
                    </div>
                    <Badge 
                      variant={order.paymentStatus === 'paid' ? 'default' : 'secondary'}
                      className={order.paymentStatus === 'paid' ? 'bg-green-500 text-white' : ''}
                    >
                      {order.paymentStatus === 'paid' ? 'Pagado' : 'Pendiente'}
                    </Badge>
                  </div>
                ))}
                {orders.length === 0 && (
                  <p className="text-center text-[#5C5C5C] py-4">No hay pedidos recientes</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const ContactMessagesTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-poppins font-bold text-[#647863]">
          Mensajes de Contacto
        </h2>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={() => handleMessageAction('filter')}>
            <Filter className="mr-2 h-4 w-4" />
            Filtrar
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleMessageAction('export')}>
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
          {selectedContacts.length > 0 && (
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={handleDeleteSelectedContacts}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar ({selectedContacts.length})
            </Button>
          )}
        </div>
      </div>

      {/* Bulk Selection Controls for Contacts */}
      {contactMessages.length > 0 && (
        <Card className="border-purple-200 bg-purple-50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleSelectAllContacts}
                  className="border-purple-300"
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  {selectedContacts.length > 0 ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
                </Button>
                {selectedContacts.length > 0 && (
                  <span className="text-sm text-purple-700 font-semibold">
                    {selectedContacts.length} mensaje(s) seleccionado(s)
                  </span>
                )}
              </div>
              {selectedContacts.length > 0 && (
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={handleDeleteSelectedContacts}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar Seleccionados
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {contactMessages.map(message => (
          <Card key={message.id} className={`${
            selectedContacts.includes(message.id) 
              ? 'border-purple-500 bg-purple-50' 
              : message.status === 'new' 
                ? 'border-[#E9A178] bg-[#E9A178]/5' 
                : ''
          }`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {/* Checkbox for selection */}
                  <input
                    type="checkbox"
                    checked={selectedContacts.includes(message.id)}
                    onChange={() => handleSelectContact(message.id)}
                    className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                  />
                  <div>
                    <CardTitle className="text-lg font-poppins text-[#647863]">
                      {message.name}
                    </CardTitle>
                    <p className="text-sm text-[#5C5C5C] font-nunito">
                      📧 {message.email} {message.phone && `• 📱 ${message.phone}`} • {new Date(message.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={message.status === 'new' ? 'default' : 'secondary'}
                    className={message.status === 'new' ? 'bg-[#E9A178] text-white' : ''}
                  >
                    {message.status === 'new' ? 'Nuevo' : message.status === 'read' ? 'Leído' : 'Respondido'}
                  </Badge>
                  {message.status === 'new' ? (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => markContactAsRead(message.id)}
                    >
                      <CheckCircle className="mr-1 h-4 w-4" />
                      Marcar leído
                    </Button>
                  ) : (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleMessageAction('markUnread', message.id)}
                      className="text-[#E9A178] border-[#E9A178]"
                    >
                      Marcar no leído
                    </Button>
                  )}
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleMessageAction('delete', message.id)}
                    className="text-red-600 border-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="mr-1 h-4 w-4" />
                    Eliminar
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-[#5C5C5C] font-nunito">
                {message.message}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  const NewsletterTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-poppins font-bold text-[#647863]">
          Suscriptores Newsletter
        </h2>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" onClick={() => handleNewsletterAction('export')}>
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
          <Button 
            variant="outline" 
            className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
            onClick={() => setShowBlogNewsletter(true)}
          >
            <FileText className="mr-2 h-4 w-4" />
            Enviar Artículo
          </Button>
          <Button className="bg-[#E9A178] hover:bg-[#E9A178]/90" onClick={() => handleNewsletterAction('new')}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Envío
          </Button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-[#647863]">
              {stats.newsletter?.active || 0}
            </div>
            <p className="text-sm text-[#5C5C5C]">Suscriptores Activos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-[#5C5C5C]">
              {stats.newsletter?.unsubscribed || 0}
            </div>
            <p className="text-sm text-[#5C5C5C]">Desuscritos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-[#647863]">
              {stats.newsletter?.total || 0}
            </div>
            <p className="text-sm text-[#5C5C5C]">Total</p>
          </CardContent>
        </Card>
      </div>

      {/* Subscribers List */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Lista de Suscriptores</CardTitle>
            <div className="flex space-x-2">
              <Input 
                placeholder="Buscar por email..." 
                className="w-64"
                value={newsletterSearchTerm}
                onChange={(e) => setNewsletterSearchTerm(e.target.value)}
              />
              <Button variant="outline" size="icon" onClick={() => setNewsletterSearchTerm('')}>
                <Search className="h-4 w-4" />
              </Button>
              {selectedSubscribers.length > 0 && (
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={handleDeleteSelectedSubscribers}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar ({selectedSubscribers.length})
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        {/* Bulk Selection Controls for Newsletter Subscribers */}
        {newsletterSubscribers.length > 0 && (
          <Card className="border-green-200 bg-green-50 mx-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleSelectAllSubscribers}
                    className="border-green-300"
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    {selectedSubscribers.length > 0 ? 'Deseleccionar Todos' : 'Seleccionar Todos'}
                  </Button>
                  {selectedSubscribers.length > 0 && (
                    <span className="text-sm text-green-700 font-semibold">
                      {selectedSubscribers.length} suscriptor(es) seleccionado(s)
                    </span>
                  )}
                </div>
                {selectedSubscribers.length > 0 && (
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    onClick={handleDeleteSelectedSubscribers}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Eliminar Seleccionados
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
        <CardContent>
          <div className="space-y-2">
            {newsletterSubscribers
              .filter(subscriber => 
                subscriber.email.toLowerCase().includes(newsletterSearchTerm.toLowerCase())
              )
              .map(subscriber => (
              <div 
                key={subscriber.id} 
                className={`flex items-center justify-between p-3 border rounded-lg ${
                  selectedSubscribers.includes(subscriber.id || subscriber.email) 
                    ? 'border-green-500 bg-green-50' 
                    : ''
                }`}
              >
                <div className="flex items-center space-x-4">
                  {/* Checkbox for selection */}
                  <input
                    type="checkbox"
                    checked={selectedSubscribers.includes(subscriber.id || subscriber.email)}
                    onChange={() => handleSelectSubscriber(subscriber.id || subscriber.email)}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                  />
                  <div>
                    <p className="font-nunito font-semibold text-[#647863]">
                      {subscriber.email}
                    </p>
                    <p className="text-xs text-[#5C5C5C]">
                      Suscrito: {new Date(subscriber.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge 
                    variant={subscriber.status === 'active' ? 'default' : 'secondary'}
                    className={subscriber.status === 'active' ? 'bg-[#E9A178] text-white' : ''}
                  >
                    {subscriber.status === 'active' ? 'Activo' : 'Inactivo'}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      console.log('Config button clicked')
                      handleNewsletterAction('config')
                    }}
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const RecipesTab = () => {
    const [showAll, setShowAll] = useState(true)
    
    const loadRecipes = async () => {
      try {
        const response = await fetch('/data-api/recipes?showAll=true')
        if (response.ok) {
          const recipesData = await response.json()
          setRecipes(recipesData || [])
        }
      } catch (error) {
        console.error('Error loading recipes:', error)
      }
    }
    
    const toggleRecipeVisibility = async (recipeId, currentVisible) => {
      try {
        const response = await fetch(`/data-api/recipes/${recipeId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            visible: !currentVisible,
            updatedAt: new Date().toISOString()
          })
        })
        
        if (response.ok) {
          // Refrescar recetas
          loadRecipes()
          toast.success(`Receta ${!currentVisible ? 'publicada' : 'ocultada'} exitosamente`)
        }
      } catch (error) {
        toast.error('Error al cambiar visibilidad de la receta')
      }
    }
    
    const filteredRecipes = showAll ? recipes : recipes.filter(r => r.visible !== false)
    
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-poppins font-bold text-[#647863]">
            Gestión de Recetas
          </h2>
          <div className="flex items-center space-x-4">
            {/* Toggle para mostrar todas las recetas */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-[#647863]">Mostrar:</label>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowAll(false)}
                  className={`px-3 py-1 text-xs rounded ${
                    !showAll 
                      ? 'bg-[#647863] text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Solo publicadas
                </button>
                <button
                  onClick={() => setShowAll(true)}
                  className={`px-3 py-1 text-xs rounded ${
                    showAll 
                      ? 'bg-[#647863] text-white' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Todas ({recipes.length})
                </button>
              </div>
            </div>
            <Button className="bg-[#647863]" onClick={handleAddRecipe}>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Receta
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecipes.map(recipe => (
            <Card key={recipe.id} className={`${recipe.visible === false ? 'opacity-60 border-orange-200' : ''}`}>
              <CardHeader>
                <div className="relative">
                  <img 
                    src={recipe.image} 
                    alt={recipe.title}
                    className="w-full h-32 object-cover rounded-lg mb-3"
                  />
                  {recipe.visible === false && (
                    <div className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 text-xs rounded">
                      Oculta
                    </div>
                  )}
                </div>
                <CardTitle className="text-lg font-poppins text-[#647863]">
                  {recipe.title}
                </CardTitle>
                <div className="flex space-x-2">
                  <Badge className="bg-[#647863] text-white text-xs">
                    {recipe.category}
                  </Badge>
                  <Badge variant="outline" className="border-[#E9A178] text-[#E9A178] text-xs">
                    {recipe.ageGroup}
                  </Badge>
                  {recipe.visible === false && (
                    <Badge variant="outline" className="border-orange-400 text-orange-600 text-xs">
                      🔒 Borrador
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-[#5C5C5C] font-nunito line-clamp-2 mb-4">
                  {recipe.description}
                </p>
                <div className="space-y-3">
                  {/* Primera fila: Editar y Eliminar */}
                  <div className="flex justify-between space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleEditRecipe(recipe.id)}
                      className="flex-1"
                    >
                      <Edit className="mr-1 h-4 w-4" />
                      Editar
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="text-red-600 border-red-200 hover:bg-red-50 flex-1"
                      onClick={() => handleDeleteRecipe(recipe.id)}
                    >
                      <Trash2 className="mr-1 h-4 w-4" />
                      Eliminar
                    </Button>
                  </div>
                  
                  {/* Segunda fila: Toggle de visibilidad centrado */}
                  <div className="flex justify-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleRecipeVisibility(recipe.id, recipe.visible !== false)}
                      className={`w-full ${
                        recipe.visible === false 
                          ? 'text-green-600 border-green-200 hover:bg-green-50' 
                          : 'text-orange-600 border-orange-200 hover:bg-orange-50'
                      }`}
                    >
                      {recipe.visible === false ? (
                        <>
                          <Eye className="mr-1 h-4 w-4" />
                          Publicar
                        </>
                      ) : (
                        <>
                          <EyeOff className="mr-1 h-4 w-4" />
                          Ocultar
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {filteredRecipes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {showAll ? 'No hay recetas' : 'No hay recetas publicadas'}
            </p>
          </div>
        )}
      </div>
    )
  }

  const OrdersTab = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h2 className="text-2xl font-poppins font-bold text-[#647863]">
          Gestión de Ventas y Pedidos
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => handleOrderAction('filter')}>
            <Filter className="mr-2 h-4 w-4" />
            Filtrar
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleOrderAction('export')}>
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
          {selectedOrders.length > 0 && (
            <Button 
              variant="destructive" 
              size="sm" 
              onClick={handleDeleteSelectedOrders}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Eliminar ({selectedOrders.length})
            </Button>
          )}
          <Button 
            variant="outline" 
            size="sm"
            onClick={createTestOrder}
            className="border-[#E9A178] text-[#E9A178] hover:bg-[#E9A178] hover:text-white"
          >
            <Plus className="mr-2 h-4 w-4" />
            Venta de Prueba
          </Button>
        </div>
      </div>

      {/* Bulk Selection Controls */}
      {orders.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleSelectAllOrders}
                  className="border-blue-300"
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  {selectedOrders.length > 0 ? 'Deseleccionar Todas' : 'Seleccionar Todas'}
                </Button>
                {selectedOrders.length > 0 && (
                  <span className="text-sm text-blue-700 font-semibold">
                    {selectedOrders.length} pedido(s) seleccionado(s)
                  </span>
                )}
              </div>
              {selectedOrders.length > 0 && (
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={handleDeleteSelectedOrders}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Eliminar Seleccionados
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex flex-col sm:flex-row sm:items-center justify-between space-y-2 sm:space-y-0">
            <span>Buscar Pedidos</span>
            <div className="flex items-center space-x-2">
              <Input 
                placeholder="Buscar por #pedido, email o nombre..." 
                className="w-full sm:w-80"
                value={ordersSearchTerm}
                onChange={(e) => setOrdersSearchTerm(e.target.value)}
              />
              <Button variant="outline" size="icon" onClick={() => setOrdersSearchTerm('')}>
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Revenue Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-[#E9A178]/20">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-[#E9A178]">
              ${stats.totalRevenue?.toFixed(2) || '0.00'}
            </div>
            <p className="text-sm text-[#5C5C5C]">Ingresos Totales</p>
          </CardContent>
        </Card>
        <Card className="border-[#647863]/20">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-[#647863]">
              {stats.totalOrders || 0}
            </div>
            <p className="text-sm text-[#5C5C5C]">Total Pedidos</p>
          </CardContent>
        </Card>
        <Card className="border-green-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">
              {stats.paidOrders || 0}
            </div>
            <p className="text-sm text-[#5C5C5C]">Pedidos Pagados</p>
          </CardContent>
        </Card>
        <Card className="border-orange-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">
              {stats.pendingOrders || 0}
            </div>
            <p className="text-sm text-[#5C5C5C]">Pedidos Pendientes</p>
          </CardContent>
        </Card>
      </div>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-poppins text-[#647863]">
            Listado de Pedidos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingBag className="h-12 w-12 text-[#647863]/50 mx-auto mb-4" />
                <h3 className="text-lg font-poppins font-bold text-[#647863] mb-2">
                  No hay pedidos aún
                </h3>
                <p className="text-[#5C5C5C] font-nunito">
                  Los pedidos aparecerán aquí cuando los clientes realicen compras.
                </p>
              </div>
            ) : (
              (Array.isArray(orders) ? orders : [])
                .filter(order => 
                  order.orderNumber?.toLowerCase().includes(ordersSearchTerm.toLowerCase()) ||
                  order.customerInfo?.email?.toLowerCase().includes(ordersSearchTerm.toLowerCase()) ||
                  order.customerInfo?.name?.toLowerCase().includes(ordersSearchTerm.toLowerCase()) ||
                  order.paymentMethod?.toLowerCase().includes(ordersSearchTerm.toLowerCase())
                )
                .map(order => (
                <Card key={order.id} className={`border-l-4 ${selectedOrders.includes(order.id) ? 'border-blue-500 bg-blue-50' : 'border-[#647863]'}`}>
                  <CardContent className="p-4">
                    <div className="space-y-4">
                      {/* Header row with checkbox and main info */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            checked={selectedOrders.includes(order.id)}
                            onChange={() => handleSelectOrder(order.id)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <div>
                            <h3 className="font-poppins font-semibold text-[#647863]">
                              {order.orderNumber}
                            </h3>
                            <div className="flex flex-wrap gap-1 mt-1">
                              <Badge 
                                className={
                                  order.paymentStatus === 'paid' 
                                    ? 'bg-[#E9A178] text-white text-xs' 
                                    : order.paymentStatus === 'pending'
                                    ? 'bg-orange-100 text-orange-800 text-xs'
                                    : 'bg-red-100 text-red-800 text-xs'
                                }
                              >
                                {order.paymentStatus === 'paid' ? 'Pagado' : 
                                 order.paymentStatus === 'pending' ? 'Pendiente' : 'Fallido'}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {order.status === 'processing' ? 'Procesando' :
                                 order.status === 'confirmed' ? 'Confirmado' :
                                 order.status === 'shipped' ? 'Enviado' :
                                 order.status === 'delivered' ? 'Entregado' : 'Cancelado'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl sm:text-2xl font-poppins font-bold text-[#E9A178]">
                            ${order.total?.toFixed(2)}
                          </div>
                        </div>
                      </div>

                      {/* Customer info and details */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-nunito font-semibold text-[#647863]">
                            {order.customerInfo.name}
                          </p>
                          <p className="text-[#5C5C5C] break-all">{order.customerInfo.email}</p>
                          <p className="text-[#5C5C5C]">{order.customerInfo.phone}</p>
                        </div>
                        <div>
                          <p className="text-[#5C5C5C]">
                            <strong>Dirección:</strong> {order.customerInfo.address}, {order.customerInfo.city}
                          </p>
                          <p className="text-[#5C5C5C]">
                            <strong>Método:</strong> {order.paymentMethod?.toUpperCase()}
                          </p>
                          <p className="text-[#5C5C5C]">
                            <strong>Fecha:</strong> {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Products info */}
                      <div>
                        <p className="text-[#5C5C5C] text-sm">
                          <strong>Productos:</strong> {order.items?.map(item => `${item.name} (${item.quantity})`).join(', ')}
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-wrap gap-2 justify-end">
                        <Button variant="outline" size="sm" onClick={() => handleOrderAction('view', order.id)}>
                          <Eye className="mr-1 h-4 w-4" />
                          Ver
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleOrderAction('edit', order.id)}>
                          <Edit className="mr-1 h-4 w-4" />
                          Editar
                        </Button>
                        {order.paymentStatus === 'pending' && (
                          <Button 
                            size="sm" 
                            onClick={() => handleOrderAction('markPaid', order.id)}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <CheckCircle className="mr-1 h-4 w-4" />
                            Marcar Pagado
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const ProductsTab = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-poppins font-bold text-[#647863]">
          Gestión de Productos
        </h2>
        <div className="flex space-x-2">
          <Button className="bg-green-600 hover:bg-green-700" onClick={() => setShowSimpleProductCreator(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Editor Avanzado
          </Button>
        </div>
      </div>

      {/* Products Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-[#647863]/20">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-[#647863]">
              {stats.totalProducts || 0}
            </div>
            <p className="text-sm text-[#5C5C5C]">Total Productos</p>
          </CardContent>
        </Card>
        <Card className="border-green-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">
              {stats.activeProducts || 0}
            </div>
            <p className="text-sm text-[#5C5C5C]">Activos</p>
          </CardContent>
        </Card>
        <Card className="border-orange-200">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">
              {stats.featuredProducts || 0}
            </div>
            <p className="text-sm text-[#5C5C5C]">Destacados</p>
          </CardContent>
        </Card>
      </div>

      {/* Products List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-poppins text-[#647863]">
            Lista de Productos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {products.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingBag className="h-12 w-12 text-[#647863]/50 mx-auto mb-4" />
                <h3 className="text-lg font-poppins font-bold text-[#647863] mb-2">
                  No hay productos
                </h3>
                <p className="text-[#5C5C5C] font-nunito">
                  Agrega tu primer producto para empezar a vender.
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {products.map(product => (
                  <Card key={product.id} className="border-l-4 border-[#E9A178]">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          {product.images && product.images.length > 0 ? (
                            <img 
                              src={product.images[0]} 
                              alt={product.name}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-16 h-16 bg-[#647863]/10 rounded-lg flex items-center justify-center">
                              <ShoppingBag className="h-8 w-8 text-[#647863]/50" />
                            </div>
                          )}
                          <div className="flex-1">
                            <h3 className="font-poppins font-semibold text-[#647863]">
                              {product.name}
                            </h3>
                            <p className="text-sm text-[#5C5C5C] line-clamp-2">
                              {product.description}
                            </p>
                            <div className="flex items-center space-x-4 mt-2">
                              <Badge 
                                className={product.active !== false ? 'bg-[#E9A178] text-white' : 'bg-red-100 text-red-800'}
                              >
                                {product.active !== false ? 'Activo' : 'Inactivo'}
                              </Badge>
                              <Badge variant="outline">
                                {product.category}
                              </Badge>
                              {product.featured && (
                                <Badge className="bg-[#E9A178] text-white">
                                  Destacado
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                          <div className="text-2xl font-poppins font-bold text-[#E9A178]">
                            ${product.price}
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="outline" size="sm" onClick={() => handleViewProduct(product.id)}>
                              <Eye className="mr-1 h-4 w-4" />
                              Ver
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleEditProduct(product.id)}>
                              <Edit className="mr-1 h-4 w-4" />
                              Editar
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-red-600 border-red-200 hover:bg-red-50"
                              onClick={() => handleDeleteProduct(product.id)}
                            >
                              <Trash2 className="mr-1 h-4 w-4" />
                              Eliminar
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  // Services Tab Component
  const ServicesTab = () => {
    const [services, setServices] = useState([])
    const [showServiceForm, setShowServiceForm] = useState(false)
    const [editingService, setEditingService] = useState(null)
    const [loadingServices, setLoadingServices] = useState(true)
    
    // Load services data
    useEffect(() => {
      loadServices()
    }, [])
    
    const loadServices = async () => {
      try {
        setLoadingServices(true)
        const response = await fetch('/data-api/services')
        if (response.ok) {
          const data = await response.json()
          setServices(data || [])
        }
      } catch (error) {
        console.error('Error loading services:', error)
      } finally {
        setLoadingServices(false)
      }
    }
    
    const handleCreateService = () => {
      setEditingService(null)
      setShowServiceForm(true)
    }
    
    const handleEditService = (service) => {
      setEditingService(service)
      setShowServiceForm(true)
    }
    
    const handleDeleteService = async (serviceId) => {
      if (!confirm('¿Estás seguro de que quieres eliminar este servicio? Esta acción no se puede deshacer.')) {
        return
      }
      
      try {
        const response = await fetch(`/data-api/services?id=${serviceId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        
        if (response.ok) {
          setServices(prev => prev.filter(s => s.id !== serviceId))
          alert('✅ Servicio eliminado correctamente')
        } else {
          alert('❌ Error al eliminar el servicio')
        }
      } catch (error) {
        console.error('Error deleting service:', error)
        alert('❌ Error al eliminar el servicio')
      }
    }
    
    const handleSaveService = async (serviceData) => {
      try {
        const url = editingService 
          ? `/data-api/services?id=${editingService.id}`
          : '/data-api/services'
        
        const method = editingService ? 'PUT' : 'POST'
        
        const response = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(serviceData)
        })
        
        if (response.ok) {
          const result = await response.json()
          
          if (editingService) {
            setServices(prev => prev.map(s => 
              s.id === editingService.id ? { ...s, ...serviceData } : s
            ))
            alert('✅ Servicio actualizado correctamente')
          } else {
            setServices(prev => [...prev, { ...serviceData, id: result.id || Date.now().toString() }])
            alert('✅ Servicio creado correctamente')
          }
          
          setShowServiceForm(false)
          setEditingService(null)
        } else {
          alert('❌ Error al guardar el servicio')
        }
      } catch (error) {
        console.error('Error saving service:', error)
        alert('❌ Error al guardar el servicio')
      }
    }
    
    const serviceStats = {
      totalServices: services.length,
      activeServices: services.filter(s => s.status === 'published').length,
      draftServices: services.filter(s => s.status === 'draft').length
    }
    
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-poppins font-bold text-[#647863]">
            Gestión de Servicios
          </h2>
          <Button className="bg-green-600 hover:bg-green-700" onClick={handleCreateService}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Servicio
          </Button>
        </div>

        {/* Services Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-[#647863]/20">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-[#647863]">
                {serviceStats.totalServices}
              </div>
              <p className="text-sm text-[#5C5C5C]">Total Servicios</p>
            </CardContent>
          </Card>
          <Card className="border-green-200">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-600">
                {serviceStats.activeServices}
              </div>
              <p className="text-sm text-[#5C5C5C]">Publicados</p>
            </CardContent>
          </Card>
          <Card className="border-orange-200">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-orange-600">
                {serviceStats.draftServices}
              </div>
              <p className="text-sm text-[#5C5C5C]">Borradores</p>
            </CardContent>
          </Card>
        </div>

        {/* Services List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-poppins text-[#647863]">
              Lista de Servicios
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingServices ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#647863] mx-auto mb-4"></div>
                <p className="text-[#5C5C5C]">Cargando servicios...</p>
              </div>
            ) : services.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-[#647863]/50 mx-auto mb-4" />
                <h3 className="text-lg font-poppins font-bold text-[#647863] mb-2">
                  No hay servicios
                </h3>
                <p className="text-[#5C5C5C] font-nunito mb-4">
                  Crea tu primer servicio para ofrecer asesorías y consultas.
                </p>
                <Button onClick={handleCreateService} className="bg-[#647863] hover:bg-[#647863]/90">
                  <Plus className="mr-2 h-4 w-4" />
                  Crear Primer Servicio
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {services.map(service => (
                  <Card key={service.id} className="border-l-4 border-green-400">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          {service.images && service.images.length > 0 ? (
                            <img 
                              src={service.images[0]} 
                              alt={service.name}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-16 h-16 bg-[#647863]/10 rounded-lg flex items-center justify-center">
                              <Clock className="h-8 w-8 text-[#647863]/50" />
                            </div>
                          )}
                          <div>
                            <h3 className="font-poppins font-bold text-[#647863] text-lg">
                              {service.name}
                            </h3>
                            <p className="text-[#5C5C5C] text-sm mb-1">
                              {service.shortDescription || 'Sin descripción'}
                            </p>
                            <div className="flex items-center space-x-3 text-xs text-[#5C5C5C]">
                              {service.duration && (
                                <span className="flex items-center">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {service.duration}
                                </span>
                              )}
                              {service.idealFor && (
                                <span className="flex items-center">
                                  <Users className="h-3 w-3 mr-1" />
                                  {service.idealFor}
                                </span>
                              )}
                              <span className={`px-2 py-1 rounded-full text-xs ${
                                service.status === 'published' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {service.status === 'published' ? 'Publicado' : 'Borrador'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                          <div className="text-2xl font-poppins font-bold text-green-600">
                            ${service.price}
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="outline" size="sm" onClick={() => handleEditService(service)}>
                              <Edit className="mr-1 h-4 w-4" />
                              Editar
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="text-red-600 border-red-200 hover:bg-red-50"
                              onClick={() => handleDeleteService(service.id)}
                            >
                              <Trash2 className="mr-1 h-4 w-4" />
                              Eliminar
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Service Form Modal */}
        {showServiceForm && (
          <ServiceForm
            service={editingService}
            onSave={handleSaveService}
            onCancel={() => {
              setShowServiceForm(false)
              setEditingService(null)
            }}
          />
        )}
      </div>
    )
  }

  // Service Form Component
  const ServiceForm = ({ service, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
      name: service?.name || '',
      price: service?.price?.toString() || '',
      shortDescription: service?.shortDescription || '',
      description: service?.description || '',
      images: service?.images || [],
      duration: service?.duration || '',
      idealFor: service?.idealFor || '',
      delivery: service?.delivery || '',
      features: service?.features || [''],
      status: service?.status || 'draft',
      featured: service?.featured || false,
      popular: service?.popular || false,
      rating: service?.rating?.toString() || '5.0',
      reviewCount: service?.reviewCount?.toString() || '0',
      sortOrder: service?.sortOrder?.toString() || '0'
    })
    
    const [uploading, setUploading] = useState(false)
    
    const handleSubmit = (e) => {
      e.preventDefault()
      
      if (!formData.name.trim()) {
        alert('El nombre del servicio es obligatorio')
        return
      }
      if (!formData.price) {
        alert('El precio es obligatorio')
        return
      }
      
      onSave({
        ...formData,
        price: parseFloat(formData.price),
        rating: parseFloat(formData.rating) || 5.0,
        reviewCount: parseInt(formData.reviewCount) || 0,
        sortOrder: parseInt(formData.sortOrder) || 0,
        features: formData.features.filter(f => f.trim()),
        productType: 'service'
      })
    }
    
    const handleImageUpload = async (files) => {
      if (!files.length) return
      
      setUploading(true)
      
      try {
        for (const file of files) {
          const formDataUpload = new FormData()
          formDataUpload.append('file', file)
          formDataUpload.append('folder', 'blog')
          
          const response = await fetch('/api/upload', {
            method: 'POST',
            body: formDataUpload
          })
          
          const result = await response.json()
          if (result.success && result.url) {
            setFormData(prev => ({
              ...prev,
              images: [...prev.images, result.url]
            }))
          } else {
            throw new Error(result.error || 'Failed to upload image')
          }
        }
      } catch (error) {
        alert('Error al subir imagen: ' + error.message)
      }
      
      setUploading(false)
    }
    
    const removeImage = (index) => {
      setFormData(prev => ({
        ...prev,
        images: prev.images.filter((_, i) => i !== index)
      }))
    }
    
    const addFeature = () => {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, '']
      }))
    }
    
    const updateFeature = (index, value) => {
      setFormData(prev => ({
        ...prev,
        features: prev.features.map((f, i) => i === index ? value : f)
      }))
    }
    
    const removeFeature = (index) => {
      setFormData(prev => ({
        ...prev,
        features: prev.features.filter((_, i) => i !== index)
      }))
    }
    
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto">
        <Card className="w-full max-w-4xl m-4 max-h-[90vh] overflow-y-auto">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl text-[#647863]">
              {service ? 'Editar Servicio' : 'Crear Nuevo Servicio'}
            </CardTitle>
            <Button variant="ghost" onClick={onCancel}>
              <X className="h-5 w-5" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#647863] mb-2">
                    Nombre del Servicio *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-[#647863]"
                    placeholder="Ej: Asesoría Virtual BLW"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#647863] mb-2">
                    Precio (USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-[#647863]"
                    placeholder="75.00"
                    required
                  />
                </div>
              </div>
              
              {/* Service Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#647863] mb-2">
                    Duración
                  </label>
                  <input
                    type="text"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-[#647863]"
                    placeholder="60 minutos"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#647863] mb-2">
                    Ideal para
                  </label>
                  <input
                    type="text"
                    value={formData.idealFor}
                    onChange={(e) => setFormData({...formData, idealFor: e.target.value})}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-[#647863]"
                    placeholder="Madres primerizas"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#647863] mb-2">
                    Modalidad
                  </label>
                  <input
                    type="text"
                    value={formData.delivery}
                    onChange={(e) => setFormData({...formData, delivery: e.target.value})}
                    className="w-full p-3 border rounded-lg focus:outline-none focus:border-[#647863]"
                    placeholder="Zoom, Presencial"
                  />
                </div>
              </div>

              {/* Descriptions */}
              <div>
                <label className="block text-sm font-medium text-[#647863] mb-2">
                  Descripción Breve
                </label>
                <textarea
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({...formData, shortDescription: e.target.value})}
                  rows={2}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:border-[#647863]"
                  placeholder="Descripción corta que aparece en la card"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#647863] mb-2">
                  Descripción Completa
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={4}
                  className="w-full p-3 border rounded-lg focus:outline-none focus:border-[#647863]"
                  placeholder="Descripción detallada del servicio"
                />
              </div>

              {/* Images */}
              <div>
                <label className="block text-sm font-medium text-[#647863] mb-2">
                  Imágenes del Servicio
                </label>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e.target.files)}
                  className="w-full p-3 border rounded-lg"
                  disabled={uploading}
                />
                {uploading && <p className="text-sm text-blue-600 mt-2">Subiendo imagen...</p>}
                
                {formData.images.length > 0 && (
                  <div className="grid grid-cols-4 gap-2 mt-4">
                    {formData.images.map((image, index) => (
                      <div key={index} className="relative">
                        <img src={image} alt="" className="w-full h-20 object-cover rounded" />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Features */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-[#647863]">
                    Qué Incluye (Features)
                  </label>
                  <Button type="button" variant="outline" size="sm" onClick={addFeature}>
                    <Plus className="h-4 w-4 mr-1" />
                    Agregar
                  </Button>
                </div>
                <div className="space-y-2">
                  {formData.features.map((feature, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                        className="flex-1 p-2 border rounded focus:outline-none focus:border-[#647863]"
                        placeholder="Ej: Menú personalizado, Seguimiento por WhatsApp"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeFeature(index)}
                        className="text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Configuration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={formData.featured}
                      onChange={(e) => setFormData({...formData, featured: e.target.checked})}
                    />
                    <label htmlFor="featured" className="text-sm text-gray-700">
                      Destacado
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="popular"
                      checked={formData.popular}
                      onChange={(e) => setFormData({...formData, popular: e.target.checked})}
                    />
                    <label htmlFor="popular" className="text-sm text-gray-700">
                      Popular
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Estado
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="w-full p-2 border rounded focus:outline-none focus:border-[#647863]"
                    >
                      <option value="draft">Borrador</option>
                      <option value="published">Publicado</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Rating (1-5)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={formData.rating}
                      onChange={(e) => setFormData({...formData, rating: e.target.value})}
                      className="w-full p-2 border rounded focus:outline-none focus:border-[#647863]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      # Reseñas
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.reviewCount}
                      onChange={(e) => setFormData({...formData, reviewCount: e.target.value})}
                      className="w-full p-2 border rounded focus:outline-none focus:border-[#647863]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Orden
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.sortOrder}
                      onChange={(e) => setFormData({...formData, sortOrder: e.target.value})}
                      className="w-full p-2 border rounded focus:outline-none focus:border-[#647863]"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-4">
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancelar
                </Button>
                <Button type="submit" className="bg-[#647863] hover:bg-[#647863]/90">
                  <Save className="mr-2 h-4 w-4" />
                  {service ? 'Actualizar' : 'Crear'} Servicio
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Blog Post Form Component - Protected Content
  const BlogPostForm = ({ post, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
      title: post?.title || '',
      content: post?.content || '',
      excerpt: post?.excerpt || '',
      category: post?.category || 'General',
      tags: post?.tags?.join(', ') || '',
      featuredImage: post?.featuredImage || '',
      images: post?.images || [],
      seoTitle: post?.seoTitle || '',
      seoDescription: post?.seoDescription || '',
      status: post?.status || 'draft',
      publishDate: post?.publishDate ? new Date(post.publishDate).toISOString().split('T')[0] : ''
    })
    
    // Preserve original content to prevent accidental changes
    const [originalContent, setOriginalContent] = useState(post?.content || '')
    const [contentChanged, setContentChanged] = useState(false)
    
    const [imageUploading, setImageUploading] = useState(false)
    const [dragOver, setDragOver] = useState(false)

    // Newsletter state for images  
    const [newsletterContent, setNewsletterContent] = useState('')
    const [newsletterImages, setNewsletterImages] = useState([])
    const [uploadingNewsletter, setUploadingNewsletter] = useState(false)

    const handleSubmit = (e) => {
      e.preventDefault()
      
      if (!formData.title.trim() || !formData.content.trim()) {
        alert('Título y contenido son requeridos')
        return
      }

      // Confirm if content was changed significantly
      if (post && !contentChanged && formData.content !== originalContent) {
        const confirmChange = confirm(
          '¿Estás seguro de que quieres cambiar el contenido del artículo? ' +
          'Si solo estás cambiando imágenes, puedes cancelar y el contenido se mantendrá igual.'
        )
        if (!confirmChange) {
          setFormData(prev => ({ ...prev, content: originalContent }))
          return
        }
      }

      const postData = {
        ...formData,
        tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
        publishDate: formData.publishDate ? new Date(formData.publishDate) : new Date()
      }

      onSave(postData)
    }

    const handleChange = useCallback((e) => {
      const { name, value } = e.target
      setFormData(prev => ({
        ...prev,
        [name]: value
      }))
    }, [])

    // Handle content changes separately to track modifications - FIXED: Use useCallback to prevent re-renders
    const handleContentChange = useCallback((content) => {
      setFormData(prev => ({ ...prev, content }))
      setContentChanged(content !== originalContent)
    }, [originalContent])

    // Image handling functions
    const handleImageUpload = async (files) => {
      if (!files || files.length === 0) return
      
      setImageUploading(true)
      
      try {
        const uploadPromises = Array.from(files).map(async (file) => {
          const formData = new FormData()
          formData.append('file', file)
          formData.append('folder', 'blog')
          
          const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
          })
          
          const result = await response.json()
          
          if (result.success) {
            return result.url
          } else {
            throw new Error(result.error || 'Failed to upload image')
          }
        })
        
        const uploadedUrls = await Promise.all(uploadPromises)
        
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, ...uploadedUrls]
        }))
        
        // Set first image as featured if no featured image exists
        if (!formData.featuredImage && uploadedUrls.length > 0) {
          setFormData(prev => ({
            ...prev,
            featuredImage: uploadedUrls[0]
          }))
        }
        
      } catch (error) {
        console.error('Error uploading images:', error)
        alert('Error al subir las imágenes')
      } finally {
        setImageUploading(false)
      }
    }

    const handleDrop = (e) => {
      e.preventDefault()
      setDragOver(false)
      
      const files = e.dataTransfer.files
      if (files.length > 0) {
        handleImageUpload(files)
      }
    }

    const handleDragOver = (e) => {
      e.preventDefault()
      setDragOver(true)
    }

    const handleDragLeave = (e) => {
      e.preventDefault()
      setDragOver(false)
    }

    const removeImage = (indexToRemove) => {
      setFormData(prev => ({
        ...prev,
        images: prev.images.filter((_, index) => index !== indexToRemove)
      }))
    }

    const setAsFeatured = (imageUrl) => {
      setFormData(prev => ({
        ...prev,
        featuredImage: imageUrl
      }))
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-poppins font-bold text-[#647863]">
            {post ? 'Editar Post' : 'Nuevo Post'}
          </h2>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
            <Button 
              className="bg-[#647863] hover:bg-[#647863]/90"
              onClick={handleSubmit}
            >
              <Save className="mr-2 h-4 w-4" />
              Guardar
            </Button>
          </div>
        </div>

        <Card className="border-[#647863]/20">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Título *
                    </label>
                    <Input
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      className="border-[#647863]/20 focus:border-[#647863]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Categoría
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-[#647863]/20 rounded-md focus:border-[#647863] focus:outline-none"
                    >
                      <option value="General">General</option>
                      <option value="BLW">BLW</option>
                      <option value="Recetas">Recetas</option>
                      <option value="Salud">Salud</option>
                      <option value="Desarrollo">Desarrollo</option>
                      <option value="Educación">Educación</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Tags (separados por coma)
                    </label>
                    <Input
                      name="tags"
                      value={formData.tags}
                      onChange={handleChange}
                      placeholder="baby led weaning, alimentación, bebés"
                      className="border-[#647863]/20 focus:border-[#647863]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Imágenes del Post
                    </label>
                    
                    {/* Image Upload Area */}
                    <div
                      className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                        dragOver 
                          ? 'border-[#647863] bg-[#647863]/5' 
                          : 'border-[#647863]/20 hover:border-[#647863]/40'
                      }`}
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onClick={() => document.getElementById('image-upload').click()}
                    >
                      {imageUploading ? (
                        <div className="text-[#647863]">
                          <Upload className="h-8 w-8 mx-auto mb-2 animate-pulse" />
                          <p>Subiendo imágenes...</p>
                        </div>
                      ) : (
                        <div className="text-[#647863]/60">
                          <ImageIcon className="h-8 w-8 mx-auto mb-2" />
                          <p>Arrastra imágenes aquí o haz clic para seleccionar</p>
                          <p className="text-xs mt-1">Formatos: JPG, PNG, GIF</p>
                        </div>
                      )}
                    </div>
                    
                    <input
                      id="image-upload"
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e.target.files)}
                      className="hidden"
                    />

                    {/* Image Preview Grid */}
                    {formData.images.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm text-[#647863] mb-2">
                          Imágenes subidas ({formData.images.length})
                        </p>
                        <div className="grid grid-cols-3 gap-3">
                          {formData.images.map((imageUrl, index) => (
                            <div key={index} className="relative group">
                              <img
                                src={imageUrl}
                                alt={`Imagen ${index + 1}`}
                                className="w-full h-24 object-cover rounded border"
                              />
                              
                              {/* Image Actions */}
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={(e) => {
                                    e.preventDefault()
                                    setAsFeatured(imageUrl)
                                  }}
                                  className="text-white border-white hover:bg-white hover:text-black text-xs h-7 px-2"
                                  title="Establecer como imagen destacada"
                                >
                                  {formData.featuredImage === imageUrl ? (
                                    <Star className="h-3 w-3 fill-current" />
                                  ) : (
                                    <Star className="h-3 w-3" />
                                  )}
                                </Button>
                                
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={(e) => {
                                    e.preventDefault()
                                    removeImage(index)
                                  }}
                                  className="text-white border-white hover:bg-red-500 hover:border-red-500 text-xs h-7 px-2"
                                  title="Eliminar imagen"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        {/* Featured Image Indicator */}
                        {formData.featuredImage && (
                          <div className="mt-2 p-2 bg-[#647863]/10 rounded text-xs text-[#647863]">
                            ⭐ Imagen destacada seleccionada
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Estado
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-[#647863]/20 rounded-md focus:border-[#647863] focus:outline-none"
                    >
                      <option value="draft">Borrador</option>
                      <option value="published">Publicado</option>
                      <option value="scheduled">Programado</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Fecha de Publicación
                    </label>
                    <Input
                      type="date"
                      name="publishDate"
                      value={formData.publishDate}
                      onChange={handleChange}
                      className="border-[#647863]/20 focus:border-[#647863]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Título SEO
                    </label>
                    <Input
                      name="seoTitle"
                      value={formData.seoTitle}
                      onChange={handleChange}
                      placeholder="Se usará el título si está vacío"
                      className="border-[#647863]/20 focus:border-[#647863]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#647863] mb-2">
                      Descripción SEO
                    </label>
                    <textarea
                      name="seoDescription"
                      value={formData.seoDescription}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Descripción para motores de búsqueda (max 160 caracteres)"
                      className="w-full px-3 py-2 border border-[#647863]/20 rounded-md focus:border-[#647863] focus:outline-none resize-none"
                      maxLength={160}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.seoDescription.length}/160 caracteres
                    </p>
                  </div>
                </div>
              </div>

              {/* Excerpt */}
              <div>
                <label className="block text-sm font-medium text-[#647863] mb-2">
                  Extracto
                </label>
                <textarea
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Resumen breve del post (se generará automáticamente si está vacío)"
                  className="w-full px-3 py-2 border border-[#647863]/20 rounded-md focus:border-[#647863] focus:outline-none resize-none"
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-medium text-[#647863] mb-2">
                  Contenido *
                </label>
                <RichTextEditor
                  value={formData.content}
                  onChange={handleContentChange}
                  placeholder="Escribe el contenido de tu artículo aquí. Usa la barra de herramientas para dar formato como títulos, negritas, listas, etc."
                />
                {contentChanged && (
                  <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-xs text-yellow-800">
                    ⚠️ El contenido ha sido modificado. Los cambios se guardarán al enviar el formulario.
                  </div>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  💡 <strong>Consejos:</strong> Usa los títulos (H1, H2) para organizar tu contenido. 
                  Las negritas ayudan a resaltar información importante. 
                  Las listas hacen el contenido más fácil de leer.
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Blog Tab Component
  const BlogTab = () => {
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [editingPost, setEditingPost] = useState(null)
    const [showPostForm, setShowPostForm] = useState(false)

    const filteredPosts = (blogPosts || []).filter(post => {
      if (!post || !post.title) return false
      
      const matchesSearch = searchTerm === '' || 
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (post.excerpt && post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()))
      
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'published' && post.published) || 
        (statusFilter === 'draft' && !post.published)
      
      return matchesSearch && matchesStatus
    })

    const handleCreatePost = () => {
      setEditingPost(null)
      setShowPostForm(true)
    }

    const handleEditPost = (post) => {
      setEditingPost(post)
      setShowPostForm(true)
    }

    const handleDeletePost = async (postId) => {
      if (!window.confirm('¿Estás seguro de que quieres eliminar este post?')) return
      
      try {
        const response = await fetch(`/data-api/blog?id=${postId}`, {
          method: 'DELETE'
        })
        
        if (response.ok) {
          setBlogPosts(blogPosts.filter(p => p.id !== postId))
          alert('Post eliminado exitosamente')
        } else {
          alert('Error al eliminar el post')
        }
      } catch (error) {
        console.error('Error deleting post:', error)
        alert('Error al eliminar el post')
      }
    }

    const handleSavePost = async (postData) => {
      try {
        const isEdit = !!editingPost
        const url = '/data-api/blog'
        const method = isEdit ? 'PUT' : 'POST'
        const body = isEdit ? { id: editingPost.id, ...postData } : postData

        const response = await fetch(url, {
          method: method,
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(body)
        })

        const result = await response.json()
        
        if (response.ok && result.success) {
          if (isEdit) {
            // Para ediciones, actualizar el post con los datos enviados ya que el backend no devuelve el post completo
            setBlogPosts(blogPosts.map(p => p.id === editingPost.id ? { ...editingPost, ...postData, updatedAt: new Date().toISOString() } : p))
          } else {
            setBlogPosts([result.post, ...blogPosts])
          }
          setShowPostForm(false)
          setEditingPost(null)
          alert(isEdit ? 'Post actualizado exitosamente' : 'Post creado exitosamente')
        } else {
          alert(result.error || result.message || 'Error al guardar el post')
        }
      } catch (error) {
        console.error('Error saving post:', error)
        alert('Error al guardar el post')
      }
    }

    const getStatusBadgeColor = (published) => {
      return published ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
    }

    const getStatusLabel = (published) => {
      return published ? 'Publicado' : 'Borrador'
    }

    if (showPostForm) {
      return <BlogPostForm 
        post={editingPost}
        onSave={handleSavePost}
        onCancel={() => {
          setShowPostForm(false)
          setEditingPost(null)
        }}
      />
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-poppins font-bold text-[#647863]">
            Gestión de Blog
          </h2>
          <Button className="bg-[#647863] hover:bg-[#647863]/90" onClick={handleCreatePost}>
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Post
          </Button>
        </div>

        {/* Blog Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="border-[#647863]/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#5C5C5C]">Total Posts</p>
                  <p className="text-2xl font-bold text-[#647863]">{stats.totalBlogPosts || 0}</p>
                </div>
                <BookOpen className="h-8 w-8 text-[#647863]/60" />
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-[#647863]/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#5C5C5C]">Publicados</p>
                  <p className="text-2xl font-bold text-green-600">{stats.publishedPosts || 0}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600/60" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#647863]/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#5C5C5C]">Borradores</p>
                  <p className="text-2xl font-bold text-gray-600">{stats.draftPosts || 0}</p>
                </div>
                <Edit className="h-8 w-8 text-gray-600/60" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#647863]/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#5C5C5C]">Programados</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.scheduledPosts || 0}</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-600/60" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="border-[#647863]/20">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Buscar posts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 border-[#647863]/20 focus:border-[#647863]"
                  />
                </div>
              </div>
              
              <div className="flex gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-[#647863]/20 rounded-md focus:border-[#647863] focus:outline-none"
                >
                  <option value="all">Todos los estados</option>
                  <option value="published">Publicados</option>
                  <option value="draft">Borradores</option>
                  <option value="scheduled">Programados</option>
                </select>
              </div>
            </div>

            {/* Blog Posts List */}
            {filteredPosts.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-[#5C5C5C] font-nunito">
                  {searchTerm || statusFilter !== 'all' ? 'No se encontraron posts con los filtros aplicados' : 'No hay posts disponibles'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPosts.map(post => (
                  <div key={post.id} className="border border-[#647863]/20 rounded-lg p-4">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-[#647863]">{post.title}</h3>
                          <Badge className={getStatusBadgeColor(post.published)}>
                            {getStatusLabel(post.published)}
                          </Badge>
                          {post.category && (
                            <Badge variant="outline" className="text-[#E9A178] border-[#E9A178]">
                              {post.category}
                            </Badge>
                          )}
                        </div>
                        
                        <p className="text-[#5C5C5C] text-sm mb-3 line-clamp-2">
                          {post.excerpt}
                        </p>
                        
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>Creado: {new Date(post.createdAt).toLocaleDateString('es-ES')}</span>
                          {post.publishDate && (
                            <span>Publicación: {new Date(post.publishDate).toLocaleDateString('es-ES')}</span>
                          )}
                          <span>{post.views || 0} vistas</span>
                          <span>{post.likes || 0} likes</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditPost(post)}
                          className="text-[#647863] border-[#647863]/30 hover:bg-[#647863]/10"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeletePost(post.id)}
                          className="text-red-500 border-red-200 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  // Carousel Tab Component - Hero Carousel Management
  const CarouselTab = () => {
    const [editingSlide, setEditingSlide] = useState(null)
    const [showSlideForm, setShowSlideForm] = useState(false)
    const [slideForm, setSlideForm] = useState({
      title: '',
      image: '',
      buttonText: '',
      buttonAction: 'ebook',
      position: 1,
      isActive: true
    })

    const buttonActions = [
      { value: 'ebook', label: 'Descargar Ebook' },
      { value: 'recursos', label: 'Explorar Recursos' },
      { value: 'tienda', label: 'Ver Tienda' },
      { value: 'planificador', label: 'Probar Planificador' },
      { value: 'asesoria', label: 'Agendar Asesoría' }
    ]

    const handleAddSlide = () => {
      setEditingSlide(null)
      setSlideForm({
        title: '',
        image: '',
        buttonText: '',
        buttonAction: 'ebook',
        position: carouselSlides.length + 1,
        isActive: true
      })
      setShowSlideForm(true)
    }

    const handleEditSlide = (slide) => {
      setEditingSlide(slide)
      setSlideForm({
        title: slide.title,
        image: slide.image,
        buttonText: slide.buttonText,
        buttonAction: slide.buttonAction,
        position: slide.position,
        isActive: slide.isActive
      })
      setShowSlideForm(true)
    }

    const handleSaveSlide = async () => {
      try {
        const slideData = {
          ...slideForm,
          id: editingSlide?.id
        }

        const response = await fetch('/data-api/carousel', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            action: editingSlide ? 'update' : 'create',
            slide: slideData
          })
        })

        if (response.ok) {
          // Reload carousel data
          const carouselRes = await fetch('/data-api/carousel')
          if (carouselRes.ok) {
            const carouselData = await carouselRes.json()
            setCarouselSlides(carouselData.slides || [])
          }

          setShowSlideForm(false)
          setEditingSlide(null)
          alert('Slide guardado exitosamente')
        } else {
          alert('Error al guardar el slide')
        }
      } catch (error) {
        console.error('Error saving slide:', error)
        alert('Error al guardar el slide')
      }
    }

    const handleDeleteSlide = async (slideId) => {
      if (!confirm('¿Estás seguro de que quieres eliminar este slide?')) return

      try {
        const response = await fetch('/data-api/carousel', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            action: 'delete',
            slide: { id: slideId }
          })
        })

        if (response.ok) {
          // Reload carousel data
          const carouselRes = await fetch('/data-api/carousel')
          if (carouselRes.ok) {
            const carouselData = await carouselRes.json()
            setCarouselSlides(carouselData.slides || [])
          }
          alert('Slide eliminado exitosamente')
        } else {
          alert('Error al eliminar el slide')
        }
      } catch (error) {
        console.error('Error deleting slide:', error)
        alert('Error al eliminar el slide')
      }
    }

    const toggleSlideStatus = async (slideId, currentStatus) => {
      try {
        const response = await fetch('/data-api/carousel', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            action: 'update',
            slide: { 
              id: slideId,
              isActive: !currentStatus
            }
          })
        })

        if (response.ok) {
          // Reload carousel data
          const carouselRes = await fetch('/data-api/carousel')
          if (carouselRes.ok) {
            const carouselData = await carouselRes.json()
            setCarouselSlides(carouselData.slides || [])
          }
        }
      } catch (error) {
        console.error('Error toggling slide status:', error)
      }
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-poppins font-bold text-[#647863]">
              Gestión de Carousel Hero
            </h2>
            <p className="text-[#5C5C5C] font-nunito">
              Administra los slides del carousel de la página principal
            </p>
          </div>
          <Button
            onClick={handleAddSlide}
            className="bg-[#647863] hover:bg-[#647863]/90 text-white"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nuevo Slide
          </Button>
        </div>

        {/* Slide Form Modal */}
        {showSlideForm && (
          <Card className="border-[#647863]/20">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{editingSlide ? 'Editar Slide' : 'Nuevo Slide'}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSlideForm(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-[#647863] mb-2">
                    Título del Slide
                  </label>
                  <Input
                    value={slideForm.title}
                    onChange={(e) => setSlideForm(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Ej: Acompañando a familias..."
                    className="border-[#647863]/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#647863] mb-2">
                    Imagen del Slide
                  </label>
                  <div className="space-y-2">
                    <CloudinaryImageUpload
                      onUploadSuccess={(imageData) => setSlideForm(prev => ({ ...prev, image: imageData.url }))}
                      folder="carousel"
                      placeholder="Subir imagen del slide (recomendado: 1600×1000px o ratio 16:10)"
                      maxSize={8000000} /* 8MB for higher quality */
                      className="border-[#647863]/30"
                    />
                    <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
                      <strong>Para mejor calidad:</strong> Usa imágenes de al menos 1600×1000px (ratio 16:10). Formatos JPG o PNG. Máximo 8MB.
                    </div>
                    <div className="text-xs text-gray-500">
                      O pega una URL:
                    </div>
                    <Input
                      value={slideForm.image}
                      onChange={(e) => setSlideForm(prev => ({ ...prev, image: e.target.value }))}
                      placeholder="https://images.unsplash.com/..."
                      className="border-[#647863]/30"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#647863] mb-2">
                    Texto del Botón
                  </label>
                  <Input
                    value={slideForm.buttonText}
                    onChange={(e) => setSlideForm(prev => ({ ...prev, buttonText: e.target.value }))}
                    placeholder="Ej: Descargar Ebook"
                    className="border-[#647863]/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#647863] mb-2">
                    Acción del Botón
                  </label>
                  <select
                    value={slideForm.buttonAction}
                    onChange={(e) => setSlideForm(prev => ({ ...prev, buttonAction: e.target.value }))}
                    className="w-full px-3 py-2 border border-[#647863]/30 rounded-md"
                  >
                    {buttonActions.map(action => (
                      <option key={action.value} value={action.value}>
                        {action.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#647863] mb-2">
                    Posición
                  </label>
                  <Input
                    type="number"
                    value={slideForm.position}
                    onChange={(e) => setSlideForm(prev => ({ ...prev, position: parseInt(e.target.value) }))}
                    min="1"
                    className="border-[#647863]/30"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="slideActive"
                    checked={slideForm.isActive}
                    onChange={(e) => setSlideForm(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="w-4 h-4 text-[#647863] border-gray-300 rounded focus:ring-[#647863]"
                  />
                  <label htmlFor="slideActive" className="text-sm font-semibold text-[#647863]">
                    Slide Activo
                  </label>
                </div>
              </div>

              {/* Hero Carousel Preview - Shows exactly how it will look */}
              {slideForm.image && (
                <div>
                  <label className="block text-sm font-semibold text-[#647863] mb-2">
                    Vista Previa - Así se verá en el Carousel Hero
                  </label>
                  <div className="bg-gradient-to-br from-[#F8F5F1] to-[#647863]/10 rounded-lg p-6">
                    <div className="grid lg:grid-cols-2 gap-6 items-center max-w-4xl">
                      {/* Text Preview */}
                      <div className="order-2 lg:order-1">
                        <h1 className="text-2xl md:text-3xl font-poppins font-bold text-[#647863] mb-4 leading-tight">
                          {slideForm.title || 'Título del slide aparecerá aquí'}
                        </h1>
                        <div className="text-base text-[#5C5C5C] mb-6 font-nunito leading-relaxed">
                          <p>
                            Mi mayor inspiración son mis hijos, Gian Felipe y Gian Lucca. 
                            Desde @ibardamom acompaño a familias que quieren iniciar la 
                            alimentación complementaria de manera tranquila, informada y feliz.
                          </p>
                        </div>
                        <div className="flex justify-center lg:justify-start">
                          <button className="bg-[#647863] hover:bg-[#647863]/90 text-white rounded-full px-6 py-2 text-sm transition-all duration-300">
                            {slideForm.buttonText || 'Texto del botón'}
                          </button>
                        </div>
                      </div>

                      {/* Image Preview - Exact carousel style */}
                      <div className="relative order-1 lg:order-2">
                        <div className="relative mx-auto max-w-sm lg:max-w-none">
                          <img
                            src={slideForm.image}
                            alt="Preview"
                            className="rounded-2xl shadow-xl w-full h-[280px] sm:h-[350px] lg:h-[400px] object-cover object-center transition-all duration-500"
                            onError={(e) => {
                              e.target.style.display = 'none'
                            }}
                          />
                          {/* "50+ Families" card preview */}
                          <div className="absolute -bottom-3 -right-3 bg-white p-3 rounded-xl shadow-lg">
                            <div className="flex items-center space-x-2">
                              <div className="bg-[#E9A178] p-2 rounded-full">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>
                                </svg>
                              </div>
                              <div>
                                <p className="font-poppins font-semibold text-[#647863] text-sm">50+</p>
                                <p className="text-xs text-[#5C5C5C] font-nunito">Familias acompañadas</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Navigation dots preview */}
                    <div className="flex justify-center mt-6 space-x-2">
                      <div className="w-3 h-3 bg-[#647863] rounded-full"></div>
                      <div className="w-3 h-3 bg-white/50 rounded-full"></div>
                      <div className="w-3 h-3 bg-white/50 rounded-full"></div>
                    </div>
                    
                    <div className="text-center mt-4">
                      <span className="text-xs text-[#647863]/60 font-nunito">
                        Preview exacto de cómo se verá en el carousel hero
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowSlideForm(false)}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleSaveSlide}
                  className="bg-[#647863] hover:bg-[#647863]/90 text-white"
                >
                  {editingSlide ? 'Actualizar' : 'Crear'} Slide
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Slides List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-[#647863]">
              Slides Actuales ({carouselSlides.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {carouselSlides.length === 0 ? (
              <div className="text-center py-8">
                <ImageIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-[#5C5C5C] font-nunito">
                  No hay slides configurados
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {carouselSlides
                  .sort((a, b) => a.position - b.position)
                  .map(slide => (
                    <div key={slide.id} className="border border-[#647863]/20 rounded-lg p-4">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                          <img
                            src={slide.image}
                            alt={slide.title}
                            className="w-24 h-16 object-cover rounded-lg"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/150x100?text=No+Image'
                            }}
                          />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline" className="bg-[#647863]/10 text-[#647863]">
                              Posición {slide.position}
                            </Badge>
                            <Badge className={slide.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                              {slide.isActive ? 'Activo' : 'Inactivo'}
                            </Badge>
                            <Badge variant="outline" className="text-[#E9A178] border-[#E9A178]">
                              {buttonActions.find(a => a.value === slide.buttonAction)?.label}
                            </Badge>
                          </div>
                          <h3 className="font-semibold text-[#647863] mb-2 line-clamp-2">
                            {slide.title}
                          </h3>
                          <p className="text-sm text-[#5C5C5C]">
                            Botón: "{slide.buttonText}"
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleSlideStatus(slide.id, slide.isActive)}
                            className={slide.isActive ? 'text-orange-600 border-orange-200' : 'text-green-600 border-green-200'}
                          >
                            {slide.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditSlide(slide)}
                            className="text-[#647863] border-[#647863]/30 hover:bg-[#647863]/10"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteSlide(slide.id)}
                            className="text-red-500 border-red-200 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  // CMS Tab Component - FULLY FUNCTIONAL
  const CMSTab = () => {
    const [selectedPage, setSelectedPage] = useState('homepage')
    const [contentForm, setContentForm] = useState({})
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)

    const pages = [
      { id: 'homepage', label: 'Página Principal' },
      { id: 'about', label: 'Sobre mí' },
      { id: 'contact', label: 'Contacto' },
      { id: 'services', label: 'Servicios' },
      { id: 'blog', label: 'Blog' }, 
      { id: 'store', label: 'Tienda' }
    ]

    // Load page content when page changes
    useEffect(() => {
      const loadPageContent = async () => {
        setLoading(true)
        try {
          const response = await fetch(`/data-api/cms?page=${selectedPage}`)
          if (response.ok) {
            const data = await response.json()
            if (data.success) {
              setContentForm(data.content || {})
            }
          }
        } catch (error) {
          console.error('Error loading page content:', error)
        }
        setLoading(false)
      }

      loadPageContent()
    }, [selectedPage])

    const handleContentSave = async () => {
      if (!contentForm || Object.keys(contentForm).length === 0) {
        alert('No hay contenido para guardar')
        return
      }

      setSaving(true)
      try {
        const response = await fetch('/data-api/cms', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            page: selectedPage,
            content: contentForm
          })
        })

        const result = await response.json()
        
        if (result.success) {
          alert('✅ Contenido guardado exitosamente! Los cambios se reflejarán en el sitio web.')
        } else {
          alert(`❌ Error al guardar: ${result.message}`)
        }
      } catch (error) {
        console.error('Error saving content:', error)
        alert('❌ Error al guardar el contenido')
      }
      setSaving(false)
    }

    const handleInputChange = (field, value) => {
      setContentForm(prev => ({
        ...prev,
        [field]: value
      }))
    }

    const handleArrayChange = (field, index, value) => {
      setContentForm(prev => ({
        ...prev,
        [field]: prev[field]?.map((item, i) => i === index ? value : item) || []
      }))
    }

    const addArrayItem = (field, defaultValue = '') => {
      setContentForm(prev => ({
        ...prev,
        [field]: [...(prev[field] || []), defaultValue]
      }))
    }

    const removeArrayItem = (field, index) => {
      setContentForm(prev => ({
        ...prev,
        [field]: prev[field]?.filter((_, i) => i !== index) || []
      }))
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-poppins font-bold text-[#647863]">
            Gestión de Contenido (CMS)
          </h2>
          <Button 
            onClick={handleContentSave} 
            disabled={saving || loading}
            className="bg-[#E9A178] hover:bg-[#E9A178]/90"
          >
            {saving ? (
              <>
                <div className="animate-spin h-4 w-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                Guardando...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Guardar Cambios
              </>
            )}
          </Button>
        </div>

        {/* Page Selector */}
        <Card>
          <CardHeader>
            <CardTitle>Seleccionar Página</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
              {pages.map(page => (
                <Button
                  key={page.id}
                  variant={selectedPage === page.id ? "default" : "outline"}
                  onClick={() => setSelectedPage(page.id)}
                  className="h-auto py-3"
                >
                  {page.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Content Editor */}
        {/* Content Editor - Dynamic based on selected page */}
        {loading ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="animate-spin h-8 w-8 border-2 border-[#E9A178] border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-[#647863]">Cargando contenido de la página...</p>
            </CardContent>
          </Card>
        ) : (
          <>
            {selectedPage === 'homepage' && (
              <Card>
                <CardHeader>
                  <CardTitle>Editar Página Principal</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Título Principal</label>
                    <input
                      type="text"
                      value={contentForm.heroTitle || ''}
                      onChange={(e) => handleInputChange('heroTitle', e.target.value)}
                      className="w-full p-3 border rounded-lg"
                      placeholder="Título principal de la página"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Subtítulo</label>
                    <textarea
                      value={contentForm.heroSubtitle || ''}
                      onChange={(e) => handleInputChange('heroSubtitle', e.target.value)}
                      className="w-full p-3 border rounded-lg resize-none"
                      rows={3}
                      placeholder="Subtítulo descriptivo"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Texto del Botón Principal</label>
                    <input
                      type="text"
                      value={contentForm.ctaText || ''}
                      onChange={(e) => handleInputChange('ctaText', e.target.value)}
                      className="w-full p-3 border rounded-lg"
                      placeholder="Ej: Comienza Tu Journey"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Características BLW</label>
                    {(contentForm.features || []).map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2 mb-2">
                        <input
                          type="text"
                          value={feature}
                          onChange={(e) => handleArrayChange('features', index, e.target.value)}
                          className="flex-1 p-2 border rounded"
                          placeholder="Característica BLW"
                        />
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeArrayItem('features', index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => addArrayItem('features', 'Nueva característica')}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Agregar Característica
                    </Button>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Imagen de Fondo</label>
                    <CloudinaryImageUpload
                      onUploadSuccess={(imageData) => handleInputChange('heroImage', imageData.url)}
                      folder="cms/homepage"
                      placeholder="Subir imagen de fondo"
                    />
                    {contentForm.heroImage && (
                      <div className="mt-2">
                        <img src={contentForm.heroImage} alt="Preview" className="w-32 h-20 object-cover rounded" />
                        <p className="text-xs text-gray-500 mt-1">Imagen actual</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {selectedPage === 'about' && (
              <Card>
                <CardHeader>
                  <CardTitle>Editar Página Sobre Mí</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Título</label>
                    <input
                      type="text"
                      value={contentForm.title || ''}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      className="w-full p-3 border rounded-lg"
                      placeholder="Sobre mí"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Subtítulo</label>
                    <input
                      type="text"
                      value={contentForm.subtitle || ''}
                      onChange={(e) => handleInputChange('subtitle', e.target.value)}
                      className="w-full p-3 border rounded-lg"
                      placeholder="Tu nombre y especialidad"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Historia Personal</label>
                    <textarea
                      value={contentForm.text || ''}
                      onChange={(e) => handleInputChange('text', e.target.value)}
                      className="w-full p-3 border rounded-lg resize-none"
                      rows={6}
                      placeholder="Cuéntanos sobre ti, tu experiencia y tu misión"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Credenciales</label>
                    {(contentForm.credentials || []).map((credential, index) => (
                      <div key={index} className="flex items-center space-x-2 mb-2">
                        <input
                          type="text"
                          value={credential}
                          onChange={(e) => handleArrayChange('credentials', index, e.target.value)}
                          className="flex-1 p-2 border rounded"
                          placeholder="Ej: Licenciada en Nutrición"
                        />
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm"
                          onClick={() => removeArrayItem('credentials', index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => addArrayItem('credentials', 'Nueva credencial')}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Agregar Credencial
                    </Button>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Tu Foto</label>
                    <CloudinaryImageUpload
                      onUploadSuccess={(imageData) => handleInputChange('image', imageData.url)}
                      folder="cms/about"
                      placeholder="Subir tu foto"
                    />
                    {contentForm.image && (
                      <div className="mt-2">
                        <img src={contentForm.image} alt="Preview" className="w-32 h-32 object-cover rounded-full" />
                        <p className="text-xs text-gray-500 mt-1">Foto actual</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {selectedPage === 'contact' && (
              <Card>
                <CardHeader>
                  <CardTitle>Editar Página de Contacto</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Título</label>
                    <input
                      type="text"
                      value={contentForm.title || ''}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      className="w-full p-3 border rounded-lg"
                      placeholder="Contacto"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Subtítulo</label>
                    <input
                      type="text"
                      value={contentForm.subtitle || ''}
                      onChange={(e) => handleInputChange('subtitle', e.target.value)}
                      className="w-full p-3 border rounded-lg"
                      placeholder="Mensaje de bienvenida"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <input
                        type="email"
                        value={contentForm.email || ''}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="w-full p-3 border rounded-lg"
                        placeholder="hola@ibardamom.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">WhatsApp</label>
                      <input
                        type="text"
                        value={contentForm.whatsapp || ''}
                        onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                        className="w-full p-3 border rounded-lg"
                        placeholder="+(507) 6676-1798"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Instagram</label>
                      <input
                        type="text"
                        value={contentForm.instagram || ''}
                        onChange={(e) => handleInputChange('instagram', e.target.value)}
                        className="w-full p-3 border rounded-lg"
                        placeholder="@ibardamom"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Ubicación</label>
                      <input
                        type="text"
                        value={contentForm.address || ''}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        className="w-full p-3 border rounded-lg"
                        placeholder="Ciudad, País"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Horarios de Atención</label>
                    <input
                      type="text"
                      value={contentForm.hours || ''}
                      onChange={(e) => handleInputChange('hours', e.target.value)}
                      className="w-full p-3 border rounded-lg"
                      placeholder="Lunes a Viernes: 9:00 AM - 6:00 PM"
                    />
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {selectedPage === 'recipes' && (
          <Card>
            <CardHeader>
              <CardTitle>Editar Sección "Recetas"</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Título Principal</label>
                <Input
                  defaultValue="Recetas deliciosas y nutritivas"
                  placeholder="Título de la sección recetas"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Texto Descriptivo</label>
                <textarea
                  defaultValue="Descubre recetas perfectas para toda la familia con ingredientes saludables y naturales"
                  className="w-full p-3 border rounded-lg resize-none"
                  rows={3}
                  placeholder="Descripción de la sección"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Configuración</label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" defaultChecked />
                    <span className="text-sm">Mostrar filtros de categoría</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" defaultChecked />
                    <span className="text-sm">Habilitar búsqueda</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" defaultChecked />
                    <span className="text-sm">Mostrar favoritos</span>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {selectedPage === 'store' && (
          <Card>
            <CardHeader>
              <CardTitle>Editar Sección "Tienda"</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Título de la Tienda</label>
                <Input
                  defaultValue="Tienda - Productos digitales y físicos"
                  placeholder="Título principal"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Mensaje promocional</label>
                <textarea
                  defaultValue="Descubre nuestros ebooks, cursos y productos físicos para apoyar tu journey de maternidad"
                  className="w-full p-3 border rounded-lg resize-none"
                  rows={3}
                  placeholder="Mensaje que aparece en la tienda"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Banner de Ofertas</label>
                <CloudinaryImageUpload
                  onUploadSuccess={(imageData) => console.log('Banner uploaded:', imageData.url)}
                  folder="cms/store"
                  placeholder="Subir banner de promociones"
                />
              </div>
            </CardContent>
          </Card>
        )}

        {selectedPage === 'services' && (
          <Card>
            <CardHeader>
              <CardTitle>Editar Sección "Servicios"</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Título de Servicios</label>
                <Input
                  defaultValue="Servicios de Acompañamiento"
                  placeholder="Título de la sección"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Descripción de servicios</label>
                <textarea
                  defaultValue="Acompañamiento personalizado en tu proceso de alimentación complementaria y maternidad consciente"
                  className="w-full p-3 border rounded-lg resize-none"
                  rows={4}
                  placeholder="Describe tus servicios"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Llamada a la acción</label>
                <Input
                  defaultValue="Agenda tu consulta personalizada"
                  placeholder="Texto del botón principal"
                />
              </div>
            </CardContent>
          </Card>
        )}

        {selectedPage === 'blog' && (
          <Card>
            <CardHeader>
              <CardTitle>Editar Sección "Blog"</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Título del Blog</label>
                <Input
                  defaultValue="Blog - Maternidad y Alimentación Consciente"
                  placeholder="Título principal del blog"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Subtítulo</label>
                <textarea
                  defaultValue="Consejos, experiencias y recursos para acompañarte en tu journey de maternidad"
                  className="w-full p-3 border rounded-lg resize-none"
                  rows={2}
                  placeholder="Subtítulo descriptivo"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Imagen de cabecera</label>
                <CloudinaryImageUpload
                  onUploadSuccess={(imageData) => console.log('Blog header uploaded:', imageData.url)}
                  folder="cms/blog"
                  placeholder="Subir imagen de cabecera del blog"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Configuración</label>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" defaultChecked />
                    <span className="text-sm">Mostrar artículos destacados</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" defaultChecked />
                    <span className="text-sm">Habilitar comentarios</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" defaultChecked />
                    <span className="text-sm">Mostrar newsletter signup</span>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {selectedPage === 'contact' && (
          <Card>
            <CardHeader>
              <CardTitle>Editar Sección "Contacto"</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Título de Contacto</label>
                <Input
                  defaultValue="¡Conversemos!"
                  placeholder="Título de la sección contacto"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Mensaje de bienvenida</label>
                <textarea
                  defaultValue="¿Tienes dudas sobre alimentación complementaria? ¿Quieres saber más sobre mis servicios? ¡Escríbeme!"
                  className="w-full p-3 border rounded-lg resize-none"
                  rows={3}
                  placeholder="Mensaje que aparece en la página de contacto"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Información de contacto</label>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Email</label>
                    <Input
                      defaultValue="hola@ibardamom.com"
                      placeholder="Email de contacto"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Instagram</label>
                    <Input
                      defaultValue="@ibardamom"
                      placeholder="Handle de Instagram"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {selectedPage !== 'homepage' && selectedPage !== 'about' && selectedPage !== 'recipes' && selectedPage !== 'store' && selectedPage !== 'services' && selectedPage !== 'blog' && selectedPage !== 'contact' && (
          <Card>
            <CardContent className="py-12 text-center">
              <FileEdit className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-[#647863] mb-2">
                Editor de {pages.find(p => p.id === selectedPage)?.label}
              </h3>
              <p className="text-gray-600">
                La funcionalidad completa de CMS para esta sección será implementada en la próxima versión.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  const SettingsTab = () => {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-poppins font-bold text-[#647863] mb-4">
            Configuración del Sistema
          </h2>
          <p className="text-[#5C5C5C] font-nunito">
            Gestiona la configuración de tu tienda y servicios
          </p>
        </div>

        {/* E-commerce System Toggle */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-poppins text-[#647863] flex items-center">
              <ShoppingBag className="mr-3 h-6 w-6" />
              Sistema de E-commerce
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <h3 className="font-semibold text-lg mb-2 text-gray-800">
                  Modo de Tienda Actual
                </h3>
                <p className="text-gray-600 mb-4">
                  Selecciona qué sistema usar para mostrar productos y procesar pagos
                </p>
                
                <div className="grid md:grid-cols-2 gap-4 mb-6">
                  {/* Emergent System */}
                  <div className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    !isShopifyMode 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-200 bg-white hover:border-green-300'
                  }`} onClick={() => !isShopifyMode || handleShopifyToggle()}>
                    <div className="flex items-center mb-3">
                      <div className={`w-4 h-4 rounded-full mr-3 ${
                        !isShopifyMode ? 'bg-green-500' : 'bg-gray-300'
                      }`}></div>
                      <h4 className="font-semibold text-gray-800">Sistema Emergent</h4>
                      {!isShopifyMode && (
                        <Badge className="ml-2 bg-green-500">Activo</Badge>
                      )}
                    </div>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Sistema interno actual</li>
                      <li>• Carrito personalizado</li>
                      <li>• PayPal + pagos manuales</li>
                      <li>• Inventario local</li>
                    </ul>
                  </div>
                  
                  {/* Shopify System */}
                  <div className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    isShopifyMode 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 bg-white hover:border-blue-300'
                  }`} onClick={() => isShopifyMode || handleShopifyToggle()}>
                    <div className="flex items-center mb-3">
                      <div className={`w-4 h-4 rounded-full mr-3 ${
                        isShopifyMode ? 'bg-blue-500' : 'bg-gray-300'
                      }`}></div>
                      <h4 className="font-semibold text-gray-800">Sistema Shopify</h4>
                      {isShopifyMode && (
                        <Badge className="ml-2 bg-blue-500">Activo</Badge>
                      )}
                    </div>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Carrito Shopify integrado</li>
                      <li>• Múltiples métodos de pago</li>
                      <li>• Gestión automática de stock</li>
                      <li>• Emails automáticos</li>
                    </ul>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    Última modificación: {new Date().toLocaleDateString('es-ES')}
                  </div>
                  <Button
                    onClick={handleShopifyToggle}
                    className="bg-[#647863] hover:bg-[#5a6c59]"
                  >
                    Cambiar a {isShopifyMode ? 'Emergent' : 'Shopify'}
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Current Status Display */}
            <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-orange-600 mr-2" />
                <span className="font-semibold text-orange-800">
                  Sistema activo: {isShopifyMode ? 'Shopify' : 'Emergent'}
                </span>
              </div>
              <p className="text-sm text-orange-700 mt-2">
                {isShopifyMode 
                  ? 'Los productos se muestran usando widgets de Shopify. Los pagos se procesan através de Shopify.'
                  : 'Los productos se muestran desde la base de datos interna. Los pagos se procesan localmente.'
                }
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Integration Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-poppins text-[#647863] flex items-center">
              <Settings className="mr-3 h-6 w-6" />
              Configuración de Integración
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-2">Shopify</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Configuración actual de Shopify
                </p>
                <div className="bg-gray-50 p-3 rounded text-sm font-mono">
                  <div>Dominio: 0nsesx-1i.myshopify.com</div>
                  <div>Token: ***...5c3</div>
                  <div>Productos: 2 activos</div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">PayPal</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Estado de la integración con PayPal
                </p>
                <div className="bg-gray-50 p-3 rounded text-sm">
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    <span>Conectado y funcionando</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!user || (user.role !== 'admin' && user.role !== 'editor')) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-poppins font-bold text-[#647863] mb-2">
          Acceso Denegado
        </h2>
        <p className="text-[#5C5C5C] font-nunito">
          No tienes permisos para acceder al panel de administración.
        </p>
      </div>
    )
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'orders', label: 'Ventas', icon: TrendingUp },
    { id: 'messages', label: 'Mensajes', icon: MessageCircle },
    { id: 'newsletter', label: 'Newsletter', icon: Mail },
    { id: 'carousel', label: 'Carousel Hero', icon: ImageIcon },
    { id: 'recipes', label: 'Recetas', icon: BookOpen },
    { id: 'blog', label: 'Blog', icon: Edit },
    { id: 'users', label: 'Usuarios', icon: Users },
    { id: 'products', label: 'Productos', icon: ShoppingBag },
    { id: 'services', label: 'Servicios', icon: Clock },
    { id: 'cms', label: 'Contenido', icon: FileEdit },
    { id: 'settings', label: 'Configuración', icon: Settings },
  ]

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-0 sm:p-4">
      <div className="w-full h-full sm:max-w-7xl sm:h-[90vh] bg-white sm:rounded-2xl shadow-2xl flex flex-col sm:flex-row overflow-hidden">
        {/* Sidebar - Mobile: Top bar, Desktop: Side bar */}
        <div className="w-full sm:w-64 bg-[#647863] text-white p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-8">
            <h1 className="text-lg sm:text-xl font-poppins font-bold">Panel Admin</h1>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={onClose}
              className="text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          {/* Mobile: Horizontal scroll tabs, Desktop: Vertical nav */}
          <nav className="flex sm:flex-col overflow-x-auto sm:overflow-x-visible space-x-2 sm:space-x-0 sm:space-y-2 pb-2 sm:pb-0">
            {tabs.map(tab => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    console.log('Tab clicked:', tab.id)
                    setActiveTab(tab.id)
                  }}
                  className={`flex-shrink-0 sm:w-full flex items-center space-x-2 sm:space-x-3 px-3 sm:px-4 py-2 sm:py-3 rounded-lg transition-colors whitespace-nowrap ${
                    activeTab === tab.id 
                      ? 'bg-white/20 text-white' 
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="font-nunito text-sm sm:text-base">{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#647863]"></div>
              <p className="ml-4 text-[#647863]">Cargando... (activeTab: {activeTab})</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && <DashboardTab />}
              {activeTab === 'orders' && <OrdersTab />}
              {activeTab === 'messages' && <ContactMessagesTab />}
              {activeTab === 'newsletter' && <NewsletterTab />}
              {activeTab === 'recipes' && <RecipesTab />}
              {activeTab === 'carousel' && <CarouselTab />}
              {activeTab === 'blog' && <BlogTab />}
              {activeTab === 'users' && <UsersTab />}
              {activeTab === 'products' && <ProductsTab />}
              {activeTab === 'services' && <ServicesTab />}
              {activeTab === 'cms' && <CMSTab />}
              {activeTab === 'settings' && <SettingsTab />}
            </>
          )}
        </div>
      </div>
      
      {/* Product Preview Modal */}
      {viewingProduct && <ProductPreviewModal />}
      
      {/* Newsletter Modals */}
      {showNewsletter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#647863]">Crear Nuevo Envío</h3>
              <button
                onClick={() => setShowNewsletter(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Campaign Info */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de la Campaña
                  </label>
                  <input 
                    type="text" 
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="Ej: Newsletter Semanal - Febrero 2025"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Asunto del Email
                  </label>
                  <input 
                    type="text" 
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="Nuevas recetas BLW para tu bebé"
                  />
                </div>
              </div>
              
              {/* Recipients */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Destinatarios
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input type="radio" name="recipients" value="all" className="mr-2" defaultChecked />
                    <span>Todos los suscriptores activos ({newsletterSubscribers.filter(s => s.status === 'active').length})</span>
                  </label>
                  <label className="flex items-center">
                    <input type="radio" name="recipients" value="segment" className="mr-2" />
                    <span>Segmento específico</span>
                  </label>
                </div>
              </div>
              
              {/* Content Template */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Template de Contenido
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option value="default">Template por Defecto</option>
                  <option value="recipes">Template de Recetas</option>
                  <option value="tips">Template de Consejos</option>
                  <option value="products">Template de Productos</option>
                </select>
              </div>
              
              {/* Content Editor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contenido del Email
                </label>
                <textarea 
                  id="newsletter-content"
                  rows={8}
                  className="w-full p-3 border border-gray-300 rounded-md"
                  value={newsletterContent}
                  onChange={(e) => setNewsletterContent(e.target.value)}
                  placeholder="Escribe el contenido de tu newsletter aquí...

¡Hola {{nombre}}!

Esta semana tenemos nuevas recetas BLW que te van a encantar:

• [Receta 1]
• [Receta 2] 
• [Receta 3]

¡Saludos!
El equipo de @ibardamom"
                />
              </div>
              
              {/* Image Upload Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Imágenes para el Newsletter
                </label>
                
                {/* Image Upload Area */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#E9A178] transition-colors">
                  <div className="text-gray-500">
                    <Upload className="h-8 w-8 mx-auto mb-2" />
                    <p>Arrastra imágenes aquí o haz clic para seleccionar</p>
                    <p className="text-xs mt-1">Formatos: JPG, PNG, GIF (máx. 2MB cada una)</p>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    id="newsletter-images"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files)
                      if (files.length === 0) return
                      
                      setUploadingNewsletter(true)
                      
                      try {
                        const newImages = []
                        for (const file of files) {
                          if (file.size > 2 * 1024 * 1024) {
                            alert(`${file.name} es muy grande (máx 2MB)`)
                            continue
                          }
                          
                          // Create preview URL
                          const imageUrl = URL.createObjectURL(file)
                          newImages.push({
                            id: Date.now() + Math.random(),
                            name: file.name,
                            url: imageUrl,
                            file: file
                          })
                        }
                        
                        setNewsletterImages(prev => [...prev, ...newImages])
                        alert(`${newImages.length} imagen(es) agregada(s) exitosamente`)
                        
                      } catch (error) {
                        console.error('Error uploading images:', error)
                        alert('Error al subir las imágenes')
                      } finally {
                        setUploadingNewsletter(false)
                        e.target.value = '' // Reset input
                      }
                    }}
                  />
                  <Button 
                    variant="outline" 
                    className="mt-3"
                    onClick={() => document.getElementById('newsletter-images').click()}
                    disabled={uploadingNewsletter}
                  >
                    <ImageIcon className="mr-2 h-4 w-4" />
                    {uploadingNewsletter ? 'Subiendo...' : 'Seleccionar Imágenes'}
                  </Button>
                </div>
                
                {/* Image Gallery */}
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-2">Imágenes disponibles:</p>
                  <div className="grid grid-cols-6 gap-2">
                    {/* Default sample images */}
                    <div className="relative group cursor-pointer">
                      <img
                        src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=150&q=80"
                        alt="Bebé comiendo"
                        className="w-full h-16 object-cover rounded border hover:border-[#E9A178]"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-white border-white text-xs"
                          onClick={() => {
                            const imageHtml = '<img src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=400&q=80" alt="Bebé comiendo" style="max-width: 300px; height: auto; margin: 10px 0;" />'
                            setNewsletterContent(prev => prev + '\n\n' + imageHtml)
                            alert('✅ Imagen agregada al contenido')
                          }}
                        >
                          Usar
                        </Button>
                      </div>
                    </div>
                    
                    <div className="relative group cursor-pointer">
                      <img
                        src="https://images.unsplash.com/photo-1609501676725-7186f932a4de?auto=format&fit=crop&w=150&q=80"
                        alt="Receta BLW"
                        className="w-full h-16 object-cover rounded border hover:border-[#E9A178]"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-white border-white text-xs"
                          onClick={() => {
                            const imageHtml = '<img src="https://images.unsplash.com/photo-1609501676725-7186f932a4de?auto=format&fit=crop&w=400&q=80" alt="Receta BLW" style="max-width: 300px; height: auto; margin: 10px 0;" />'
                            setNewsletterContent(prev => prev + '\n\n' + imageHtml)
                            alert('✅ Imagen agregada al contenido')
                          }}
                        >
                          Usar
                        </Button>
                      </div>
                    </div>
                    
                    <div className="relative group cursor-pointer">
                      <img
                        src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=150&q=80"
                        alt="Alimentación complementaria"
                        className="w-full h-16 object-cover rounded border hover:border-[#E9A178]"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-white border-white text-xs"
                          onClick={() => {
                            const imageHtml = '<img src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=400&q=80" alt="Alimentación complementaria" style="max-width: 300px; height: auto; margin: 10px 0;" />'
                            setNewsletterContent(prev => prev + '\n\n' + imageHtml)
                            alert('✅ Imagen agregada al contenido')
                          }}
                        >
                          Usar
                        </Button>
                      </div>
                    </div>
                    
                    {/* User uploaded images */}
                    {newsletterImages.map((image) => (
                      <div key={image.id} className="relative group cursor-pointer">
                        <img
                          src={image.url}
                          alt={image.name}
                          className="w-full h-16 object-cover rounded border hover:border-[#E9A178]"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-white border-white text-xs mr-1"
                            onClick={() => {
                              const imageHtml = `<img src="${image.url}" alt="${image.name}" style="max-width: 300px; height: auto; margin: 10px 0;" />`
                              setNewsletterContent(prev => prev + '\n\n' + imageHtml)
                              alert('✅ Imagen agregada al contenido')
                            }}
                          >
                            Usar
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="text-red-500 border-red-500 text-xs"
                            onClick={() => {
                              URL.revokeObjectURL(image.url)
                              setNewsletterImages(prev => prev.filter(img => img.id !== image.id))
                            }}
                          >
                            ✕
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    <div className="border-2 border-dashed border-gray-300 rounded flex items-center justify-center h-16 hover:border-[#E9A178] transition-colors cursor-pointer"
                         onClick={() => document.getElementById('newsletter-images').click()}>
                      <Plus className="h-6 w-6 text-gray-400" />
                    </div>
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-500">
                    💡 Tip: Haz clic en "Usar" para insertar la imagen en tu contenido
                  </div>
                </div>
              </div>
              
              {/* Scheduling */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Envío
                  </label>
                  <select className="w-full p-2 border border-gray-300 rounded-md">
                    <option value="now">Enviar ahora</option>
                    <option value="schedule">Programar envío</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha y Hora (si programado)
                  </label>
                  <input 
                    type="datetime-local" 
                    className="w-full p-2 border border-gray-300 rounded-md"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={() => setShowNewsletter(false)}>
                Cancelar
              </Button>
              <Button 
                variant="outline" 
                className="text-[#647863] border-[#647863] hover:bg-[#647863]/10"
                onClick={handleNewsletterPreview}
              >
                Vista Previa
              </Button>
              <Button 
                className="bg-[#E9A178] hover:bg-[#E9A178]/90"
                onClick={handleCreateCampaign}
              >
                Crear Campaña
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {showNewsletterConfig && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#647863]">Configuración de Newsletter</h3>
              <button
                onClick={() => setShowNewsletterConfig(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* SMTP Configuration */}
              <div>
                <h4 className="font-semibold text-[#647863] mb-3">Configuración SMTP</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Servidor SMTP
                    </label>
                    <input 
                      type="text" 
                      className="w-full p-2 border border-gray-300 rounded-md"
                      placeholder="smtp.gmail.com"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Puerto
                    </label>
                    <input 
                      type="number" 
                      className="w-full p-2 border border-gray-300 rounded-md"
                      placeholder="587"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email de Envío
                    </label>
                    <input 
                      type="email" 
                      className="w-full p-2 border border-gray-300 rounded-md"
                      placeholder="newsletter@ibardamom.com"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contraseña/Token
                    </label>
                    <input 
                      type="password" 
                      className="w-full p-2 border border-gray-300 rounded-md"
                      placeholder="••••••••••••"
                    />
                  </div>
                </div>
              </div>
              
              {/* Brand Settings */}
              <div>
                <h4 className="font-semibold text-[#647863] mb-3">Configuración de Marca</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre del Remitente
                    </label>
                    <input 
                      type="text" 
                      className="w-full p-2 border border-gray-300 rounded-md"
                      placeholder="@ibardamom - María José"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL del Logo
                    </label>
                    <input 
                      type="url" 
                      className="w-full p-2 border border-gray-300 rounded-md"
                      placeholder="https://ibardamom.com/logo.png"
                    />
                  </div>
                </div>
              </div>
              
              {/* Integration Settings */}
              <div>
                <h4 className="font-semibold text-[#647863] mb-3">Integraciones</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h5 className="font-medium">Mailchimp</h5>
                      <p className="text-sm text-gray-500">Integración con Mailchimp para gestión avanzada</p>
                    </div>
                    <Button variant="outline" size="sm">
                      Configurar
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <h5 className="font-medium">SendGrid</h5>
                      <p className="text-sm text-gray-500">Servicio de envío de emails profesional</p>
                    </div>
                    <Button variant="outline" size="sm">
                      Configurar
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={() => setShowNewsletterConfig(false)}>
                Cancelar
              </Button>
              <Button className="bg-[#E9A178] hover:bg-[#E9A178]/90">
                Guardar Configuración
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Newsletter Preview Modal */}
      {showNewsletterPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#647863]">Vista Previa del Newsletter</h3>
              <button
                onClick={() => setShowNewsletterPreview(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* Preview Panel */}
              <div>
                <h4 className="font-semibold text-[#647863] mb-3">Vista Previa del Email</h4>
                <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 min-h-[400px]">
                  {/* Email Header */}
                  <div className="bg-white rounded-lg p-4 mb-4 shadow-sm">
                    <div className="flex items-center mb-3">
                      <div className="w-8 h-8 bg-[#647863] rounded-full flex items-center justify-center text-white text-sm font-bold">
                        @
                      </div>
                      <div className="ml-3">
                        <div className="font-semibold text-sm">@ibardamom</div>
                        <div className="text-xs text-gray-500">ibardamom@gmail.com</div>
                      </div>
                    </div>
                    <div className="text-lg font-semibold text-gray-900 mb-2">
                      {newsletterForm.subject || 'Asunto del email aparecerá aquí'}
                    </div>
                    <div className="text-xs text-gray-500">
                      Para: {newsletterForm.recipients === 'all' 
                        ? `${newsletterSubscribers.filter(s => s.status === 'active').length} suscriptores` 
                        : 'Segmento seleccionado'}
                    </div>
                  </div>
                  
                  {/* Email Content */}
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <div 
                      className="prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ 
                        __html: newsletterContent.replace(/\n/g, '<br>') || 'El contenido del newsletter aparecerá aquí...' 
                      }}
                    />
                    
                    {/* Show images if any */}
                    {newsletterImages.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm text-gray-600 mb-2">Imágenes incluidas:</p>
                        <div className="grid grid-cols-2 gap-2">
                          {newsletterImages.slice(0, 4).map((image) => (
                            <img
                              key={image.id}
                              src={image.url}
                              alt={image.name}
                              className="w-full h-20 object-cover rounded border"
                            />
                          ))}
                        </div>
                        {newsletterImages.length > 4 && (
                          <p className="text-xs text-gray-500 mt-1">
                            +{newsletterImages.length - 4} imágenes más
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Campaign Details */}
              <div>
                <h4 className="font-semibold text-[#647863] mb-3">Detalles de la Campaña</h4>
                <div className="space-y-4">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-700">Nombre de la Campaña</div>
                    <div className="text-gray-900">{newsletterForm.campaignName || 'No especificado'}</div>
                  </div>
                  
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-700">Destinatarios</div>
                    <div className="text-gray-900">
                      {newsletterForm.recipients === 'all' 
                        ? `Todos los suscriptores (${newsletterSubscribers.filter(s => s.status === 'active').length})` 
                        : 'Segmento específico'}
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-700">Template</div>
                    <div className="text-gray-900">
                      {newsletterForm.template === 'default' ? 'Template por Defecto' :
                       newsletterForm.template === 'recipes' ? 'Template de Recetas' :
                       newsletterForm.template === 'tips' ? 'Template de Consejos' :
                       newsletterForm.template === 'products' ? 'Template de Productos' :
                       'Template por Defecto'}
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-sm font-medium text-gray-700">Estadísticas</div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div>📧 Asunto: {newsletterForm.subject ? 'Definido' : 'No definido'}</div>
                      <div>📝 Contenido: {newsletterContent.length} caracteres</div>
                      <div>🖼️ Imágenes: {newsletterImages.length}</div>
                    </div>
                  </div>
                  
                  {newsletterContent.length > 0 && (
                    <div className="bg-green-50 border border-green-200 p-3 rounded-lg">
                      <div className="text-sm font-medium text-green-800">✅ Listo para enviar</div>
                      <div className="text-xs text-green-600">
                        Tu newsletter está completo y listo para ser enviado.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={() => setShowNewsletterPreview(false)}>
                Editar
              </Button>
              <Button 
                className="bg-[#E9A178] hover:bg-[#E9A178]/90"
                onClick={() => {
                  setShowNewsletterPreview(false)
                  handleCreateCampaign()
                }}
              >
                Proceder con Envío
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Message Filter Modal */}
      {showMessageFilter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#647863]">Filtrar Mensajes</h3>
              <button
                onClick={() => setShowMessageFilter(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado del Mensaje
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option value="">Todos los estados</option>
                  <option value="new">Nuevo</option>
                  <option value="read">Leído</option>
                  <option value="replied">Respondido</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Consulta
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option value="">Todos los tipos</option>
                  <option value="general">Consulta General</option>
                  <option value="support">Soporte</option>
                  <option value="complaint">Queja</option>
                  <option value="suggestion">Sugerencia</option>
                  <option value="product">Consulta de Producto</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Buscar en Mensajes
                </label>
                <input 
                  type="text" 
                  className="w-full p-2 border border-gray-300 rounded-md"
                  placeholder="Buscar por nombre, email o contenido..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rango de Fechas
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" className="p-2 border border-gray-300 rounded-md" />
                  <input type="date" className="p-2 border border-gray-300 rounded-md" />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={() => setShowMessageFilter(false)}>
                Cancelar
              </Button>
              <Button className="bg-[#E9A178] hover:bg-[#E9A178]/90">
                Aplicar Filtros
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Order Filter Modal */}
      {showOrderFilter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#647863]">Filtrar Pedidos</h3>
              <button
                onClick={() => setShowOrderFilter(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado del Pedido
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option value="">Todos los estados</option>
                  <option value="pending">Pendiente</option>
                  <option value="processing">Procesando</option>
                  <option value="confirmed">Confirmado</option>
                  <option value="shipped">Enviado</option>
                  <option value="delivered">Entregado</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado del Pago
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option value="">Todos los pagos</option>
                  <option value="paid">Pagado</option>
                  <option value="pending">Pendiente</option>
                  <option value="failed">Fallido</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Método de Pago
                </label>
                <select className="w-full p-2 border border-gray-300 rounded-md">
                  <option value="">Todos los métodos</option>
                  <option value="paypal">PayPal</option>
                  <option value="yappy">Yappy</option>
                  <option value="ach">ACH</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rango de Fechas
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" className="p-2 border border-gray-300 rounded-md" />
                  <input type="date" className="p-2 border border-gray-300 rounded-md" />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={() => setShowOrderFilter(false)}>
                Cancelar
              </Button>
              <Button className="bg-[#E9A178] hover:bg-[#E9A178]/90">
                Aplicar Filtros
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Order View Modal */}
      {viewingOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#647863]">
                Detalles del Pedido: {viewingOrder.orderNumber}
              </h3>
              <button
                onClick={() => setViewingOrder(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Customer Info */}
              <div className="border rounded-lg p-4">
                <h4 className="font-semibold text-[#647863] mb-2">Información del Cliente</h4>
                <div className="grid md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p><strong>Nombre:</strong> {viewingOrder.customerInfo.name}</p>
                    <p><strong>Email:</strong> {viewingOrder.customerInfo.email}</p>
                    <p><strong>Teléfono:</strong> {viewingOrder.customerInfo.phone}</p>
                  </div>
                  <div>
                    <p><strong>Dirección:</strong> {viewingOrder.customerInfo.address}</p>
                    <p><strong>Ciudad:</strong> {viewingOrder.customerInfo.city}</p>
                  </div>
                </div>
              </div>
              
              {/* Order Items */}
              <div className="border rounded-lg p-4">
                <h4 className="font-semibold text-[#647863] mb-2">Productos</h4>
                <div className="space-y-2">
                  {viewingOrder.items?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span>{item.name} x{item.quantity}</span>
                      <span className="font-medium">${item.price}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Payment & Status */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-4">
                  <h4 className="font-semibold text-[#647863] mb-2">Pago</h4>
                  <p><strong>Método:</strong> {viewingOrder.paymentMethod?.toUpperCase()}</p>
                  <p><strong>Estado:</strong> 
                    <Badge className={
                      viewingOrder.paymentStatus === 'paid' 
                        ? 'bg-green-100 text-green-800 ml-2' 
                        : 'bg-orange-100 text-orange-800 ml-2'
                    }>
                      {viewingOrder.paymentStatus === 'paid' ? 'Pagado' : 'Pendiente'}
                    </Badge>
                  </p>
                  <p><strong>Total:</strong> <span className="text-lg font-bold text-[#E9A178]">${viewingOrder.total?.toFixed(2)}</span></p>
                </div>
                
                <div className="border rounded-lg p-4">
                  <h4 className="font-semibold text-[#647863] mb-2">Estado del Pedido</h4>
                  <Badge variant="outline" className="mb-2">
                    {viewingOrder.status === 'processing' ? 'Procesando' :
                     viewingOrder.status === 'confirmed' ? 'Confirmado' :
                     viewingOrder.status === 'shipped' ? 'Enviado' :
                     viewingOrder.status === 'delivered' ? 'Entregado' : 'Cancelado'}
                  </Badge>
                  <p className="text-sm"><strong>Fecha:</strong> {new Date(viewingOrder.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={() => setViewingOrder(null)}>
                Cerrar
              </Button>
              <Button 
                className="bg-[#E9A178] hover:bg-[#E9A178]/90"
                onClick={() => {
                  setViewingOrder(null)
                  setEditingOrder(viewingOrder)
                }}
              >
                Editar Pedido
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Order Edit Modal */}
      {editingOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#647863]">
                Editar Pedido: {editingOrder.orderNumber}
              </h3>
              <button
                onClick={() => setEditingOrder(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado del Pedido
                  </label>
                  <select 
                    defaultValue={editingOrder.status}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="pending">Pendiente</option>
                    <option value="processing">Procesando</option>
                    <option value="confirmed">Confirmado</option>
                    <option value="shipped">Enviado</option>
                    <option value="delivered">Entregado</option>
                    <option value="cancelled">Cancelado</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado del Pago
                  </label>
                  <select 
                    defaultValue={editingOrder.paymentStatus}
                    className="w-full p-2 border border-gray-300 rounded-md"
                  >
                    <option value="pending">Pendiente</option>
                    <option value="paid">Pagado</option>
                    <option value="failed">Fallido</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Seguimiento
                </label>
                <input 
                  type="text" 
                  className="w-full p-2 border border-gray-300 rounded-md"
                  placeholder="Ingresa el número de seguimiento"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notas Internas
                </label>
                <textarea 
                  rows={3}
                  className="w-full p-2 border border-gray-300 rounded-md"
                  placeholder="Notas sobre el pedido..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dirección de Envío
                </label>
                <textarea 
                  rows={2}
                  defaultValue={`${editingOrder.customerInfo.address}, ${editingOrder.customerInfo.city}`}
                  className="w-full p-2 border border-gray-300 rounded-md"
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={() => setEditingOrder(null)}>
                Cancelar
              </Button>
              <Button className="bg-[#E9A178] hover:bg-[#E9A178]/90">
                Guardar Cambios
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Recipe Form Modal */}
      {showRecipeForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#647863]">
                {editingRecipe ? 'Editar Receta' : 'Nueva Receta'}
              </h3>
              <button
                onClick={() => setShowRecipeForm(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* Left Column - Basic Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Título de la Receta *
                  </label>
                  <Input
                    value={recipeForm.title}
                    onChange={(e) => updateRecipeFormField('title', e.target.value)}
                    placeholder="Ej: Puré de manzana y plátano"
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descripción *
                  </label>
                  <textarea
                    value={recipeForm.description}
                    onChange={(e) => updateRecipeFormField('description', e.target.value)}
                    placeholder="Describe brevemente la receta..."
                    className="w-full p-2 border border-gray-300 rounded-md h-20"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Categoría *
                    </label>
                    <select
                      value={recipeForm.category}
                      onChange={(e) => updateRecipeFormField('category', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="">Seleccionar categoría</option>
                      <option value="Frutas">Frutas</option>
                      <option value="Verduras">Verduras</option>
                      <option value="Desayunos">Desayunos</option>
                      <option value="Principales">Principales</option>
                      <option value="Snacks">Snacks</option>
                      <option value="Purés">Purés</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Edad Recomendada *
                    </label>
                    <select
                      value={recipeForm.ageGroup}
                      onChange={(e) => updateRecipeFormField('ageGroup', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="">Seleccionar edad</option>
                      <option value="6+ meses">6+ meses</option>
                      <option value="8+ meses">8+ meses</option>
                      <option value="10+ meses">10+ meses</option>
                      <option value="12+ meses">12+ meses</option>
                    </select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tiempo de Preparación
                    </label>
                    <Input
                      value={recipeForm.preparationTime}
                      onChange={(e) => updateRecipeFormField('preparationTime', e.target.value)}
                      placeholder="Ej: 15 minutos"
                      className="w-full"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dificultad
                    </label>
                    <select
                      value={recipeForm.difficulty}
                      onChange={(e) => updateRecipeFormField('difficulty', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md"
                    >
                      <option value="fácil">Fácil</option>
                      <option value="intermedio">Intermedio</option>
                      <option value="difícil">Difícil</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Imagen de la Receta
                  </label>
                  
                  <CloudinaryImageUpload
                    onUploadSuccess={handleRecipeImageUpload}
                    folder="recipes"
                    placeholder="Subir imagen de receta"
                    maxSize={5000000}
                  />
                  
                  {/* URL Input Alternative */}
                  <div className="mt-3">
                    <label className="text-xs text-gray-600">O ingresa URL de imagen:</label>
                    <Input
                      value={recipeForm.image}
                      onChange={(e) => updateRecipeFormField('image', e.target.value)}
                      placeholder="https://ejemplo.com/imagen.jpg"
                      className="w-full mt-1"
                    />
                  </div>
                </div>
              </div>
              
              {/* Right Column - Ingredients & Instructions */}
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Ingredientes *
                    </label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addIngredient}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Agregar
                    </Button>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {recipeForm.ingredients.map((ingredient, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={ingredient}
                          onChange={(e) => updateIngredient(index, e.target.value)}
                          placeholder={`Ingrediente ${index + 1}`}
                          className="flex-1"
                        />
                        {recipeForm.ingredients.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeIngredient(index)}
                            className="text-red-500 border-red-300"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Instrucciones *
                    </label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addInstruction}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Agregar
                    </Button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {recipeForm.instructions.map((instruction, index) => (
                      <div key={index} className="flex gap-2">
                        <div className="flex-shrink-0 w-6 h-6 bg-[#647863] text-white rounded-full flex items-center justify-center text-xs font-bold mt-1">
                          {index + 1}
                        </div>
                        <textarea
                          value={instruction}
                          onChange={(e) => updateInstruction(index, e.target.value)}
                          placeholder={`Paso ${index + 1}`}
                          className="flex-1 p-2 border border-gray-300 rounded-md h-16"
                        />
                        {recipeForm.instructions.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeInstruction(index)}
                            className="text-red-500 border-red-300 self-start mt-1"
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6 pt-4 border-t">
              <Button variant="outline" onClick={() => setShowRecipeForm(false)}>
                Cancelar
              </Button>
              <Button 
                variant="outline" 
                className="text-[#647863] border-[#647863] hover:bg-[#647863]/10"
                onClick={handleRecipePreview}
              >
                <Eye className="h-4 w-4 mr-1" />
                Vista Previa
              </Button>
              <Button 
                className="bg-[#647863] hover:bg-[#647863]/90"
                onClick={handleSaveRecipe}
              >
                {editingRecipe ? 'Actualizar Receta' : 'Crear Receta'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Recipe Preview Modal */}
      {showRecipePreview && previewRecipeData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-[#647863]">Vista Previa de la Receta</h3>
              <button
                onClick={() => setShowRecipePreview(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            {/* Recipe Preview Content */}
            <div className="bg-gradient-to-br from-[#F5F5DC] to-white rounded-lg p-6">
              {/* Header Section */}
              <div className="mb-6">
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="bg-[#647863] text-white px-2 py-1 rounded-full text-xs font-medium">
                    {previewRecipeData.category}
                  </span>
                  <span className="bg-[#E9A178] text-white px-2 py-1 rounded-full text-xs font-medium">
                    {previewRecipeData.ageGroup}
                  </span>
                  <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs font-medium">
                    {previewRecipeData.difficulty}
                  </span>
                </div>
                
                <h1 className="text-3xl font-bold text-[#647863] mb-3">
                  {previewRecipeData.title}
                </h1>
                
                <p className="text-gray-700 text-lg leading-relaxed mb-4">
                  {previewRecipeData.description}
                </p>
                
                {/* Recipe Stats */}
                <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                  {previewRecipeData.preparationTime && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{previewRecipeData.preparationTime}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>{previewRecipeData.servings || 1} porciones</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4" />
                    <span>Dificultad: {previewRecipeData.difficulty}</span>
                  </div>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div>
                  {/* Recipe Image */}
                  {previewRecipeData.image && (
                    <div className="mb-6">
                      <img
                        src={previewRecipeData.image}
                        alt={previewRecipeData.title}
                        className="w-full h-64 object-cover rounded-lg shadow-md"
                        onError={(e) => {
                          e.target.style.display = 'none'
                        }}
                      />
                    </div>
                  )}
                  
                  {/* Ingredients Section */}
                  <div className="bg-white rounded-lg p-4 shadow-sm mb-4">
                    <h3 className="text-xl font-bold text-[#647863] mb-3 flex items-center">
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      Ingredientes
                    </h3>
                    <ul className="space-y-2">
                      {previewRecipeData.ingredients.map((ingredient, index) => (
                        <li key={index} className="flex items-start">
                          <span className="flex-shrink-0 w-5 h-5 bg-[#647863] text-white rounded-full flex items-center justify-center text-xs font-bold mr-3 mt-0.5">
                            {index + 1}
                          </span>
                          <span className="text-gray-700">{ingredient}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                {/* Right Column */}
                <div>
                  {/* Instructions Section */}
                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <h3 className="text-xl font-bold text-[#647863] mb-3 flex items-center">
                      <List className="h-5 w-5 mr-2" />
                      Instrucciones
                    </h3>
                    <ol className="space-y-4">
                      {previewRecipeData.instructions.map((instruction, index) => (
                        <li key={index} className="flex">
                          <span className="flex-shrink-0 w-8 h-8 bg-[#E9A178] text-white rounded-full flex items-center justify-center text-sm font-bold mr-3">
                            {index + 1}
                          </span>
                          <div className="flex-1">
                            <p className="text-gray-700 leading-relaxed">{instruction}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                  
                  {/* Additional Info */}
                  {(previewRecipeData.blwNotes || previewRecipeData.nutritionalInfo) && (
                    <div className="bg-[#647863]/5 rounded-lg p-4 mt-4">
                      <h4 className="font-semibold text-[#647863] mb-2">Información Adicional</h4>
                      {previewRecipeData.blwNotes && (
                        <p className="text-sm text-gray-600 mb-2">
                          <strong>Notas BLW:</strong> {previewRecipeData.blwNotes}
                        </p>
                      )}
                      {previewRecipeData.nutritionalInfo && (
                        <p className="text-sm text-gray-600">
                          <strong>Info Nutricional:</strong> {previewRecipeData.nutritionalInfo}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Footer */}
              <div className="mt-6 pt-4 border-t border-gray-200 text-center text-sm text-gray-500">
                Vista previa generada por @ibardamom Admin Panel
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={() => setShowRecipePreview(false)}>
                Editar
              </Button>
              <Button 
                className="bg-[#647863] hover:bg-[#647863]/90"
                onClick={() => {
                  setShowRecipePreview(false)
                  handleSaveRecipe()
                }}
              >
                {editingRecipe ? 'Actualizar y Publicar' : 'Guardar y Publicar'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* User Form Modal */}
      {showUserForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#647863]">
                {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
              </h3>
              <button
                onClick={() => setShowUserForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Nombre</label>
                <Input
                  value={editingUser?.name || ''}
                  onChange={(e) => setEditingUser(prev => ({...prev, name: e.target.value}))}
                  placeholder="Nombre del usuario"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input
                  value={editingUser?.email || ''}
                  onChange={(e) => setEditingUser(prev => ({...prev, email: e.target.value}))}
                  placeholder="email@example.com"
                  type="email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Rol</label>
                <select 
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  value={editingUser?.role || 'Usuario'}
                  onChange={(e) => setEditingUser(prev => ({...prev, role: e.target.value}))}
                >
                  <option value="Usuario">Usuario</option>
                  <option value="Editor">Editor</option>
                  <option value="Administrador">Administrador</option>
                </select>
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setShowUserForm(false)}
              >
                Cancelar
              </Button>
              <Button 
                className="flex-1 bg-[#647863] hover:bg-[#647863]/90"
                onClick={() => {
                  alert(`Usuario ${editingUser ? 'actualizado' : 'creado'} exitosamente (simulado)`)
                  setShowUserForm(false)
                  setEditingUser(null)
                }}
              >
                {editingUser ? 'Actualizar' : 'Crear'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* User View Modal */}
      {viewingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#647863]">Información del Usuario</h3>
              <button
                onClick={() => setViewingUser(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="text-center">
                <div className="w-20 h-20 bg-[#647863] rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-10 w-10 text-white" />
                </div>
                <h4 className="text-lg font-semibold text-[#647863]">{viewingUser.name}</h4>
                <p className="text-[#5C5C5C]">{viewingUser.email}</p>
              </div>

              <div className="space-y-3 pt-4">
                <div className="flex justify-between">
                  <span className="text-sm text-[#5C5C5C]">Rol:</span>
                  <Badge className="bg-[#647863] text-white">{viewingUser.role}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-[#5C5C5C]">Estado:</span>
                  <Badge className="bg-[#E9A178] text-white">{viewingUser.status || 'Activo'}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-[#5C5C5C]">Último acceso:</span>
                  <span className="text-sm font-medium">{viewingUser.lastAccess || 'Hoy'}</span>
                </div>
                {viewingUser.permissions && (
                  <div>
                    <span className="text-sm text-[#5C5C5C] block mb-2">Permisos:</span>
                    <div className="space-y-1">
                      {viewingUser.permissions.map((permission, index) => (
                        <div key={index} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {permission}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setViewingUser(null)}
              >
                Cerrar
              </Button>
              <Button 
                className="flex-1 bg-[#647863] hover:bg-[#647863]/90"
                onClick={() => {
                  setViewingUser(null)
                  setEditingUser(viewingUser)
                  setShowUserForm(true)
                }}
              >
                Editar Usuario
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Invite User Modal */}
      {showInviteUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#647863]">Invitar Usuario</h3>
              <button
                onClick={() => setShowInviteUser(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email del usuario</label>
                <Input
                  placeholder="usuario@example.com"
                  type="email"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Rol asignado</label>
                <select className="w-full p-2 border border-gray-300 rounded-lg">
                  <option value="Usuario">Usuario</option>
                  <option value="Editor">Editor</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Mensaje personalizado (opcional)</label>
                <textarea 
                  className="w-full p-2 border border-gray-300 rounded-lg resize-none"
                  rows={3}
                  placeholder="Te invito a unirte a @ibardamom para gestionar contenido..."
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setShowInviteUser(false)}
              >
                Cancelar
              </Button>
              <Button 
                className="flex-1 bg-[#647863] hover:bg-[#647863]/90"
                onClick={() => {
                  alert('Invitación enviada exitosamente (simulado)')
                  setShowInviteUser(false)
                }}
              >
                Enviar Invitación
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Blog Newsletter Modal */}
      {showBlogNewsletter && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#647863]">Enviar Artículo del Blog como Newsletter</h3>
              <button
                onClick={() => setShowBlogNewsletter(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <div className="grid gap-6">
              {/* Article Selection */}
              <div>
                <h4 className="text-lg font-semibold text-[#647863] mb-4">Selecciona un artículo:</h4>
                <div className="grid gap-4 max-h-96 overflow-y-auto">
                  {blogPosts
                    .filter(post => post.status === 'published')
                    .map(post => (
                    <div 
                      key={post.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedBlogPost?.id === post.id 
                          ? 'border-[#647863] bg-[#647863]/5' 
                          : 'border-gray-200 hover:border-[#647863]/50'
                      }`}
                      onClick={() => setSelectedBlogPost(post)}
                    >
                      <div className="flex items-start gap-4">
                        {post.featuredImage && (
                          <img 
                            src={post.featuredImage} 
                            alt={post.title}
                            className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                          />
                        )}
                        <div className="flex-1">
                          <h5 className="font-semibold text-gray-900 mb-2">{post.title}</h5>
                          <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                            {post.excerpt || post.content.replace(/<[^>]*>/g, '').substring(0, 120) + '...'}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span className="bg-[#647863] text-white px-2 py-1 rounded">{post.category}</span>
                            <span>📅 {new Date(post.createdAt).toLocaleDateString('es-ES')}</span>
                            <span>📝 {post.content.replace(/<[^>]*>/g, '').length} caracteres</span>
                          </div>
                        </div>
                        {selectedBlogPost?.id === post.id && (
                          <div className="flex-shrink-0">
                            <CheckCircle className="h-6 w-6 text-[#647863]" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Newsletter Configuration */}
              {selectedBlogPost && (
                <div className="border-t pt-6">
                  <h4 className="text-lg font-semibold text-[#647863] mb-4">Configuración del Newsletter:</h4>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Asunto del Email (opcional)
                      </label>
                      <input
                        type="text"
                        placeholder={`Nuevo artículo: ${selectedBlogPost.title} 📖`}
                        className="w-full p-3 border border-gray-300 rounded-md"
                        id="blogNewsletterSubject"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Si no especificas, se usará: "Nuevo artículo: {selectedBlogPost.title} 📖"
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Número de destinatarios
                      </label>
                      <select className="w-full p-3 border border-gray-300 rounded-md" id="blogNewsletterRecipients">
                        <option value="">Todos los suscriptores activos</option>
                        <option value="5">Solo 5 suscriptores (prueba)</option>
                        <option value="10">Solo 10 suscriptores</option>
                        <option value="20">Solo 20 suscriptores</option>
                      </select>
                    </div>
                  </div>
                  
                  {/* Preview */}
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <h5 className="font-medium text-gray-900 mb-2">Vista previa del newsletter:</h5>
                    <div className="text-sm text-gray-600">
                      <p><strong>Artículo:</strong> {selectedBlogPost.title}</p>
                      <p><strong>Categoría:</strong> {selectedBlogPost.category}</p>
                      <p><strong>Extracto:</strong> {selectedBlogPost.excerpt || 'Extracto del artículo...'}</p>
                      <p className="mt-2">
                        <strong>Contenido:</strong> Se incluirá el artículo completo con formato profesional @ibardamom
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t">
              <Button variant="outline" onClick={() => setShowBlogNewsletter(false)}>
                Cancelar
              </Button>
              {selectedBlogPost && (
                <Button 
                  className="bg-[#E9A178] hover:bg-[#E9A178]/90"
                  onClick={() => {
                    const customSubject = document.getElementById('blogNewsletterSubject')?.value || '';
                    const recipientCount = document.getElementById('blogNewsletterRecipients')?.value || '';
                    handleSendBlogArticle(selectedBlogPost, customSubject, recipientCount);
                  }}
                >
                  📧 Enviar Artículo
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Simple Product Creator Modal */}
      {showSimpleProductCreator && (
        <SimpleProductCreator
          editingProduct={editingProductData}
          onClose={() => {
            setShowSimpleProductCreator(false)
            setEditingProductData(null)
          }}
          onSave={() => {
            fetchProducts() // Refresh products list
            setShowSimpleProductCreator(false)
            setEditingProductData(null)
          }}
        />
      )}
    </div>
  )
}

export default AdminPanel