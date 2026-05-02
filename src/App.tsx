import { useState, useEffect } from 'react'
import { initializeApp } from 'firebase/app'
import { getFirestore, collection, addDoc, Timestamp } from 'firebase/firestore'

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBadjhTAp4yCkf1mFJ7TyZyUmadpBuCZak",
  authDomain: "impulsa-tareas.firebaseapp.com",
  projectId: "impulsa-tareas",
  storageBucket: "impulsa-tareas.firebasestorage.app",
  messagingSenderId: "860341055917",
  appId: "1:860341055917:web:34520775c7deee226ff124",
  measurementId: "G-QE5VV3R0N0"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

interface FormData {
  nombre: string
  correo: string
  whatsapp: string
  curso: string
  tipoTrabajo: string
  formatoArchivo: string
  cantidad: string
  fechaEntrega: string
  urgencia: string
  descripcion: string
  lineamientos: string
}

function App() {
  const [formData, setFormData] = useState<FormData>({
    nombre: '',
    correo: '',
    whatsapp: '',
    curso: '',
    tipoTrabajo: '',
    formatoArchivo: '',
    cantidad: '',
    fechaEntrega: '',
    urgencia: '',
    descripcion: '',
    lineamientos: ''
  })

  const [mostrarExito, setMostrarExito] = useState(false)
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-fade-in')
        }
      })
    }, { threshold: 0.1 })

    document.querySelectorAll('.scroll-animate').forEach((el) => {
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.nombre || !formData.whatsapp || !formData.descripcion || !formData.urgencia) {
      alert('Por favor completa los campos obligatorios: Nombre, WhatsApp, Descripcion y Urgencia')
      return
    }

    setEnviando(true)

    try {
      // Guardar en Firebase
      const docRef = await addDoc(collection(db, 'solicitudes'), {
        ...formData,
        fechaEnvio: Timestamp.now(),
        estado: 'nueva'
      })

      console.log('Documento guardado con ID:', docRef.id)

      // Construir mensaje para WhatsApp
      const tipoTrabajoTexto = {
        'informe': 'Informe',
        'ensayo': 'Ensayo',
        'presentacion': 'Presentacion',
        'hoja-calculo': 'Hoja de Calculo',
        'otro': 'Otro'
      }[formData.tipoTrabajo] || formData.tipoTrabajo

      const formatoTexto = {
        'word': 'Word (.docx)',
        'powerpoint': 'PowerPoint (.pptx)',
        'excel': 'Excel (.xlsx)',
        'pdf': 'PDF'
      }[formData.formatoArchivo] || formData.formatoArchivo

      const urgenciaTexto = {
        'normal': '3 Dias (S/30)',
        'urgente': '2 Dias (S/45)',
        'muy-urgente': '2 Horas (S/60)'
      }[formData.urgencia] || formData.urgencia

      const mensaje = encodeURIComponent(
        `*NUEVA SOLICITUD - IMPULSA TAREAS*\n\n` +
        `*Datos del Cliente:*\n` +
        `Nombre: ${formData.nombre}\n` +
        `Correo: ${formData.correo || 'No especificado'}\n` +
        `WhatsApp: ${formData.whatsapp}\n\n` +
        `*Datos del Trabajo:*\n` +
        `Curso: ${formData.curso || 'No especificado'}\n` +
        `Tipo: ${tipoTrabajoTexto || 'No especificado'}\n` +
        `Formato: ${formatoTexto || 'No especificado'}\n` +
        `Cantidad: ${formData.cantidad || 'No especificada'} pags/diaps\n` +
        `Fecha de entrega: ${formData.fechaEntrega || 'No especificada'}\n` +
        `Urgencia: ${urgenciaTexto || 'No especificada'}\n\n` +
        `*Descripcion:*\n${formData.descripcion}\n\n` +
        `*Lineamientos:*\n${formData.lineamientos || 'No especificados'}\n\n` +
        `*ID en base de datos:* ${docRef.id}`
      )

      // Abrir WhatsApp
      window.open(`https://wa.me/51918705085?text=${mensaje}`, '_blank')

      // Mostrar mensaje de exito
      setMostrarExito(true)

      // Limpiar formulario
      setFormData({
        nombre: '',
        correo: '',
        whatsapp: '',
        curso: '',
        tipoTrabajo: '',
        formatoArchivo: '',
        cantidad: '',
        fechaEntrega: '',
        urgencia: '',
        descripcion: '',
        lineamientos: ''
      })

      // Ocultar mensaje despues de 5 segundos
      setTimeout(() => setMostrarExito(false), 5000)

    } catch (error) {
      console.error('Error al guardar:', error)
      alert('Hubo un error al enviar la solicitud. Por favor intenta de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuAbierto(false)
  }

  return (
    <div className="min-h-screen bg-black font-sans text-white">
      <nav className="fixed top-0 w-full bg-black/95 backdrop-blur-md border-b border-lime-400/20 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="text-xl md:text-2xl font-black tracking-tighter">
            <span className="text-lime-400">IMPULSA</span>
            <span className="text-white">TAREAS</span>
          </div>

          <div className="hidden md:flex gap-6 lg:gap-8 text-sm font-bold tracking-wide">
            <button onClick={() => scrollToSection('inicio')} className="text-gray-400 hover:text-lime-400 transition uppercase">Inicio</button>
            <button onClick={() => scrollToSection('servicios')} className="text-gray-400 hover:text-lime-400 transition uppercase">Servicios</button>
            <button onClick={() => scrollToSection('precios')} className="text-gray-400 hover:text-lime-400 transition uppercase">Precios</button>
            <button onClick={() => scrollToSection('formulario')} className="text-gray-400 hover:text-lime-400 transition uppercase">Solicitar</button>
            <button onClick={() => scrollToSection('contacto')} className="text-gray-400 hover:text-lime-400 transition uppercase">Contacto</button>
          </div>

          <button 
            onClick={() => setMenuAbierto(!menuAbierto)}
            className="md:hidden text-lime-400 p-2"
            aria-label="Menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuAbierto ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {menuAbierto && (
          <div className="md:hidden bg-black/95 border-t border-lime-400/20 px-4 py-4 space-y-3">
            <button onClick={() => scrollToSection('inicio')} className="block w-full text-left text-gray-400 hover:text-lime-400 transition uppercase font-bold py-2">Inicio</button>
            <button onClick={() => scrollToSection('servicios')} className="block w-full text-left text-gray-400 hover:text-lime-400 transition uppercase font-bold py-2">Servicios</button>
            <button onClick={() => scrollToSection('precios')} className="block w-full text-left text-gray-400 hover:text-lime-400 transition uppercase font-bold py-2">Precios</button>
            <button onClick={() => scrollToSection('formulario')} className="block w-full text-left text-gray-400 hover:text-lime-400 transition uppercase font-bold py-2">Solicitar</button>
            <button onClick={() => scrollToSection('contacto')} className="block w-full text-left text-gray-400 hover:text-lime-400 transition uppercase font-bold py-2">Contacto</button>
          </div>
        )}
      </nav>

      <section id="inicio" className="pt-20 md:pt-28 pb-12 md:pb-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-black"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-lime-400/5 via-transparent to-transparent"></div>
        <div className="relative max-w-7xl mx-auto px-4 text-center">
          <div className="inline-block mb-4 md:mb-6 px-3 md:px-4 py-2 border border-lime-400/30 rounded-full">
            <span className="text-lime-400 text-xs md:text-sm font-bold tracking-widest uppercase">Asesoria Academica Profesional</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black mb-4 md:mb-6 leading-none tracking-tight">
            <span className="text-lime-400">TERMINA</span>
            <br />
            <span className="text-white">TUS TRABAJOS</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-lime-400 to-emerald-400">A TIEMPO</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl mb-6 md:mb-10 max-w-2xl mx-auto text-gray-500 font-medium px-4">
            Te ayudamos a mejorar, organizar y finalizar tus trabajos academicos de forma rapida y profesional
          </p>
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center px-4">
            <button 
              onClick={() => scrollToSection('formulario')}
              className="bg-lime-400 text-black px-6 md:px-10 py-4 md:py-5 rounded-none font-black text-base md:text-lg hover:bg-lime-300 transition transform hover:scale-105 shadow-lg shadow-lime-400/20 uppercase tracking-wide"
            >
              Enviar Requerimiento
            </button>
            <button 
              onClick={() => scrollToSection('precios')}
              className="border-2 border-lime-400 text-lime-400 px-6 md:px-10 py-4 md:py-5 rounded-none font-black text-base md:text-lg hover:bg-lime-400/10 transition uppercase tracking-wide"
            >
              Ver Precios
            </button>
          </div>
        </div>
      </section>

      <section id="servicios" className="py-12 md:py-20 max-w-7xl mx-auto px-4">
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-black text-center mb-4 md:mb-6 text-lime-400 scroll-animate opacity-0 uppercase tracking-tighter">
          Nuestros Servicios
        </h2>
        <p className="text-center text-gray-500 mb-10 md:mb-16 max-w-2xl mx-auto text-sm md:text-base px-4">
          Desarrollamos trabajos en Word, PowerPoint, Excel y PDF segun los requerimientos del cliente
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            { title: 'Asesoria Academica', desc: 'Orientacion personalizada para tus trabajos' },
            { title: 'Revision y Mejora', desc: 'Corregimos y potenciamos tus redacciones' },
            { title: 'Guia Paso a Paso', desc: 'Te ensenamos como hacerlo tu mismo' },
            { title: 'Multiples Formatos', desc: 'Word, PowerPoint, Excel y PDF' }
          ].map((servicio, i) => (
            <div key={i} className={`scroll-animate opacity-0 delay-${(i+1)*100} bg-zinc-900/80 p-6 md:p-8 rounded-none border border-zinc-800 hover:border-lime-400/50 transition group`}>
              <div className="text-3xl md:text-5xl font-black text-zinc-800 group-hover:text-lime-400/20 transition mb-3 md:mb-4">0{i + 1}</div>
              <h3 className="text-lg md:text-xl font-black mb-2 md:mb-3 text-white uppercase tracking-tight">{servicio.title}</h3>
              <p className="text-gray-500 text-sm md:text-base">{servicio.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="precios" className="py-12 md:py-20 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-black text-center mb-4 md:mb-6 text-lime-400 scroll-animate opacity-0 uppercase tracking-tighter">
            Planes y Precios
          </h2>
          <p className="text-center text-gray-500 mb-10 md:mb-16 max-w-2xl mx-auto text-sm md:text-base px-4">
            El precio varia segun la urgencia de entrega. Mientras mas rapido lo necesites, mayor el valor.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 max-w-5xl mx-auto">
            {[
              { 
                nombre: 'Entrega en 3 Dias', 
                precio: 'S/30', 
                desc: 'Para trabajos con tiempo de sobra',
                tiempo: '72 HORAS',
                features: ['Revision completa', 'Formato estandar', '1 correccion incluida']
              },
              { 
                nombre: 'Entrega en 2 Dias', 
                precio: 'S/45', 
                desc: 'Para cuando necesitas rapidez',
                tiempo: '48 HORAS',
                features: ['Revision detallada', 'Formato personalizado', '2 correcciones', 'Prioridad media'],
                destacado: true 
              },
              { 
                nombre: 'Entrega Express', 
                precio: 'S/60', 
                desc: 'Para emergencias academicas',
                tiempo: '2 HORAS',
                features: ['Revision exhaustiva', 'Formato avanzado', 'Correcciones ilimitadas', 'Maxima prioridad', 'Atencion inmediata']
              }
            ].map((plan, i) => (
              <div key={i} className={`scroll-animate opacity-0 delay-${(i+1)*100} rounded-none p-6 md:p-8 ${plan.destacado ? 'bg-lime-400 text-black shadow-2xl shadow-lime-400/20 md:scale-105 border-2 border-lime-400' : 'bg-zinc-900 border border-zinc-800'}`}>
                <div className={`inline-block px-3 py-1 text-xs font-black uppercase tracking-widest mb-3 md:mb-4 ${plan.destacado ? 'bg-black text-lime-400' : 'bg-zinc-800 text-gray-400'}`}>
                  {plan.tiempo}
                </div>
                <h3 className="text-xl md:text-2xl font-black mb-2 uppercase tracking-tight">{plan.nombre}</h3>
                <div className="text-4xl md:text-5xl font-black mb-3 md:mb-4">{plan.precio}</div>
                <p className={`mb-4 md:mb-6 text-sm ${plan.destacado ? 'text-black/70' : 'text-gray-500'}`}>{plan.desc}</p>
                <ul className="space-y-2 md:space-y-3 mb-6 md:mb-8">
                  {plan.features.map((f, j) => (
                    <li key={j} className="flex items-center gap-2 text-sm">
                      <span className={plan.destacado ? 'text-black' : 'text-lime-400'}>✓</span>
                      <span className={plan.destacado ? 'text-black/80' : 'text-gray-400'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <button 
                  onClick={() => scrollToSection('formulario')}
                  className={`w-full py-3 md:py-4 font-black uppercase tracking-wide transition text-sm md:text-base ${plan.destacado ? 'bg-black text-lime-400 hover:bg-zinc-900' : 'bg-lime-400 text-black hover:bg-lime-300'}`}
                >
                  Solicitar Ahora
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 max-w-7xl mx-auto px-4">
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-black text-center mb-10 md:mb-16 text-lime-400 scroll-animate opacity-0 uppercase tracking-tighter">
          Por Que Elegirnos
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            { num: '01', title: 'Respuesta Rapida', desc: '1 a 2 horas de respuesta garantizada' },
            { num: '02', title: 'Feedback Claro', desc: 'Correcciones explicadas paso a paso' },
            { num: '03', title: 'Enfoque en Aprendizaje', desc: 'Aprende mientras mejoras tus notas' },
            { num: '04', title: 'Uso Responsable de IA', desc: 'IA como herramienta de apoyo, no reemplazo' }
          ].map((item, i) => (
            <div key={i} className={`scroll-animate opacity-0 delay-${(i+1)*100} bg-zinc-900/60 p-6 md:p-8 rounded-none border border-zinc-800 text-center hover:border-lime-400/30 transition`}>
              <div className="text-3xl md:text-4xl font-black text-zinc-700 mb-3 md:mb-4">{item.num}</div>
              <h3 className="font-black text-base md:text-lg mb-2 text-white uppercase tracking-tight">{item.title}</h3>
              <p className="text-gray-500 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="py-12 md:py-20 bg-zinc-950">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-black text-center mb-10 md:mb-16 text-lime-400 scroll-animate opacity-0 uppercase tracking-tighter">
            Tips Para Mejorar Tu Nota
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            <div className="scroll-animate opacity-0 delay-100 bg-zinc-900 p-6 md:p-10 rounded-none border border-zinc-800 hover:border-red-500/30 transition">
              <div className="text-xs font-black text-red-500 uppercase tracking-widest mb-4 md:mb-6">Errores Comunes</div>
              <h3 className="text-xl md:text-2xl font-black mb-4 md:mb-6 text-white uppercase tracking-tight">Errores Que Bajan Tu Nota</h3>
              <ul className="space-y-3 md:space-y-4 text-gray-500 text-sm md:text-base">
                <li className="flex items-start gap-3">
                  <span className="text-red-500 font-bold">×</span>
                  <span>Falta de estructura clara (introduccion, desarrollo, conclusiones)</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-500 font-bold">×</span>
                  <span>No citar fuentes correctamente</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-500 font-bold">×</span>
                  <span>Ortografia y redaccion deficiente</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-500 font-bold">×</span>
                  <span>No seguir los lineamientos del profesor</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-red-500 font-bold">×</span>
                  <span>Entregar fuera de la fecha limite</span>
                </li>
              </ul>
            </div>
            <div className="scroll-animate opacity-0 delay-200 bg-zinc-900 p-6 md:p-10 rounded-none border border-zinc-800 hover:border-lime-400/30 transition">
              <div className="text-xs font-black text-lime-400 uppercase tracking-widest mb-4 md:mb-6">Consejos Pro</div>
              <h3 className="text-xl md:text-2xl font-black mb-4 md:mb-6 text-white uppercase tracking-tight">Como Hacer Una Introduccion En 5 Minutos</h3>
              <ol className="space-y-3 md:space-y-4 text-gray-500 text-sm md:text-base list-decimal list-inside">
                <li>Contextualiza el tema (1-2 oraciones)</li>
                <li>Menciona la importancia del tema</li>
                <li>Planteamiento del problema o pregunta</li>
                <li>Objetivo del trabajo</li>
                <li>Breve mencion de la estructura</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section id="formulario" className="py-12 md:py-20 max-w-4xl mx-auto px-4">
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-black text-center mb-4 md:mb-6 text-lime-400 scroll-animate opacity-0 uppercase tracking-tighter">
          Enviar Requerimiento
        </h2>
        <p className="text-center text-gray-500 mb-8 md:mb-16 text-sm md:text-base px-4">
          Completa el formulario y te contactaremos por WhatsApp en minutos
        </p>

        {mostrarExito && (
          <div className="mb-6 md:mb-8 bg-lime-400 text-black px-4 md:px-6 py-3 md:py-4 rounded-none text-center font-black uppercase tracking-wide animate-fade-in text-sm md:text-base border-2 border-lime-400">
            ✓ Solicitud enviada y guardada correctamente. Se abrio WhatsApp con tu solicitud.
          </div>
        )}

        <form onSubmit={handleSubmit} className="scroll-animate opacity-0 bg-zinc-900 rounded-none border border-zinc-800 shadow-2xl p-6 md:p-10 lg:p-12 space-y-4 md:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div>
              <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Nombre Completo *</label>
              <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} required className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white placeholder-zinc-600 text-sm md:text-base" placeholder="Tu nombre" />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Correo Electronico</label>
              <input type="email" name="correo" value={formData.correo} onChange={handleChange} className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white placeholder-zinc-600 text-sm md:text-base" placeholder="tu@email.com" />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">WhatsApp *</label>
              <input type="tel" name="whatsapp" value={formData.whatsapp} onChange={handleChange} required className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white placeholder-zinc-600 text-sm md:text-base" placeholder="999 999 999" />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Curso</label>
              <input type="text" name="curso" value={formData.curso} onChange={handleChange} className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white placeholder-zinc-600 text-sm md:text-base" placeholder="Ej: Matematica I" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div>
              <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Tipo de Trabajo</label>
              <select name="tipoTrabajo" value={formData.tipoTrabajo} onChange={handleChange} className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white text-sm md:text-base">
                <option value="">Selecciona...</option>
                <option value="informe">Informe</option>
                <option value="ensayo">Ensayo</option>
                <option value="presentacion">Presentacion</option>
                <option value="hoja-calculo">Hoja de Calculo</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Formato del Archivo</label>
              <select name="formatoArchivo" value={formData.formatoArchivo} onChange={handleChange} className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white text-sm md:text-base">
                <option value="">Selecciona...</option>
                <option value="word">Word (.docx)</option>
                <option value="powerpoint">PowerPoint (.pptx)</option>
                <option value="excel">Excel (.xlsx)</option>
                <option value="pdf">PDF</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6">
            <div>
              <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Cantidad (pags/diaps)</label>
              <input type="number" name="cantidad" value={formData.cantidad} onChange={handleChange} className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white placeholder-zinc-600 text-sm md:text-base" placeholder="Ej: 10" />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Fecha de Entrega</label>
              <input type="date" name="fechaEntrega" value={formData.fechaEntrega} onChange={handleChange} className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white text-sm md:text-base" />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Nivel de Urgencia *</label>
              <select name="urgencia" value={formData.urgencia} onChange={handleChange} required className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white text-sm md:text-base">
                <option value="">Selecciona...</option>
                <option value="normal">3 Dias (S/30)</option>
                <option value="urgente">2 Dias (S/45)</option>
                <option value="muy-urgente">2 Horas (S/60)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Descripcion del Trabajo / Instrucciones *</label>
            <textarea name="descripcion" value={formData.descripcion} onChange={handleChange} required rows={4} className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white placeholder-zinc-600 text-sm md:text-base" placeholder="Describe que necesitas: tema, contenido, estructura, etc."></textarea>
          </div>

          <div>
            <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Lineamientos del Profesor</label>
            <textarea name="lineamientos" value={formData.lineamientos} onChange={handleChange} rows={3} className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 focus:border-transparent text-white placeholder-zinc-600 text-sm md:text-base" placeholder="Rubrica, formato requerido, criterios de evaluacion, etc."></textarea>
          </div>

          <div>
            <label className="block text-xs font-black text-gray-500 mb-2 uppercase tracking-widest">Adjuntar Archivo (Opcional)</label>
            <input type="file" className="w-full px-4 py-3 md:py-4 bg-black border border-zinc-700 rounded-none focus:ring-2 focus:ring-lime-400 text-gray-400 file:mr-4 file:py-3 file:px-6 file:rounded-none file:border-0 file:text-sm file:font-black file:bg-lime-400 file:text-black hover:file:bg-lime-300 text-sm md:text-base" />
          </div>

          <button 
            type="submit" 
            disabled={enviando}
            className={`w-full py-4 md:py-5 rounded-none font-black text-base md:text-lg uppercase tracking-wide transition transform ${enviando ? 'bg-zinc-600 text-gray-400 cursor-not-allowed' : 'bg-lime-400 text-black hover:bg-lime-300 hover:scale-[1.02] shadow-lg shadow-lime-400/20'}`}
          >
            {enviando ? 'Enviando...' : 'Enviar Solicitud por WhatsApp'}
          </button>
        </form>
      </section>

      <section className="py-12 md:py-20 bg-zinc-950">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-black text-center mb-10 md:mb-16 text-lime-400 scroll-animate opacity-0 uppercase tracking-tighter">
            Reglas Importantes
          </h2>
          <div className="scroll-animate opacity-0 bg-zinc-900 rounded-none border border-zinc-800 p-6 md:p-10 space-y-3 md:space-y-4">
            {[
              { label: 'NO', text: 'No realizamos examenes ni suplantaciones academicas' },
              { label: 'IA', text: 'Uso de IA como herramienta de apoyo, no de reemplazo' },
              { label: 'OK', text: 'Garantia de originalidad en todos los trabajos' },
              { label: 'ET', text: 'Servicio de asesoria academica etica y responsable' }
            ].map((regla, i) => (
              <div key={i} className="flex items-start gap-3 md:gap-4 p-4 md:p-5 bg-black/50 rounded-none border border-zinc-800">
                <span className="text-lg md:text-xl text-lime-400 font-black">{regla.label}</span>
                <p className="text-gray-400 font-medium text-sm md:text-base">{regla.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contacto" className="py-12 md:py-20 max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-black mb-10 md:mb-16 text-lime-400 scroll-animate opacity-0 uppercase tracking-tighter">
          Contactanos
        </h2>
        <div className="scroll-animate opacity-0 delay-100 bg-zinc-900 rounded-none border border-zinc-800 shadow-2xl p-8 md:p-12 space-y-6 md:space-y-8">
          <div className="flex flex-col md:flex-row justify-center gap-6 md:gap-12 items-center">
            <div className="flex items-center gap-3 md:gap-4 text-lg">
              <span className="text-2xl md:text-3xl">📱</span>
              <div className="text-left">
                <p className="font-black text-gray-400 text-xs uppercase tracking-widest">WhatsApp</p>
                <p className="text-lime-400 font-black text-xl md:text-2xl">918 705 085</p>
              </div>
            </div>
          </div>
          <a 
            href="https://wa.me/51918705085"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-lime-400 text-black px-8 md:px-12 py-4 md:py-5 rounded-none font-black text-base md:text-lg hover:bg-lime-300 transition transform hover:scale-105 shadow-lg shadow-lime-400/20 uppercase tracking-wide"
          >
            Escribenos por WhatsApp
          </a>
        </div>
      </section>

      <footer className="bg-black border-t border-zinc-800 text-white py-8 md:py-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-xl md:text-2xl font-black mb-2">
            <span className="text-lime-400">IMPULSA</span>
            <span className="text-white">TAREAS</span>
          </p>
          <p className="text-zinc-600 text-xs md:text-sm font-medium">© 2025 Todos los derechos reservados | Servicio de asesoria academica</p>
        </div>
      </footer>

      <a 
        href="https://wa.me/51918705085"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-4 md:bottom-6 right-4 md:right-6 bg-lime-400 text-black p-3 md:p-4 rounded-none shadow-2xl hover:bg-lime-300 transition transform hover:scale-110 z-50 animate-bounce"
        title="WhatsApp"
      >
        <svg className="w-6 h-6 md:w-8 md:h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>
    </div>
  )
}

export default App
