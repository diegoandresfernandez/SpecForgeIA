import { DEFAULT_LOCALE, type AppLocale } from "@/lib/i18n/config";

export type Messages = {
  languageName: string;
  languageLabel: string;
  auth: {
    signIn: string;
    signUp: string;
    signOut: string;
    welcomeBack: string;
    createAccount: string;
    joinMessage: string;
    freeForever: string;
    email: string;
    password: string;
    passwordHint: string;
    confirmPassword: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    confirmPasswordPlaceholder: string;
    signingIn: string;
    creatingAccount: string;
    accountCreated: string;
    accountCreatedDesc: string;
    noAccount: string;
    haveAccount: string;
    passwordsDoNotMatch: string;
    genericError: string;
  };
  landing: {
    badge: string;
    title: string;
    h1Before: string;
    h1Accent: string;
    h1After: string;
    subtitle: string;
    benefit1Title: string;
    benefit1Desc: string;
    benefit2Title: string;
    benefit2Desc: string;
    benefit3Title: string;
    benefit3Desc: string;
    ctaSignIn: string;
    ctaSignUp: string;
    ctaHint: string;
  };
  generator: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyHint: string;
  };
  specForm: {
    label: string;
    placeholder: string;
    submit: string;
    submitting: string;
    helperLoading: string;
    errorUnexpected: string;
    errorConnectionLost: string;
    errorGenerationFailed: string;
    errorServer: string;
    exampleIdeasLabel: string;
    exampleIdeas: { label: string; text: string }[];
    modelLabel: string;
    modelTiers: { fast: string; powerful: string };
  };
  history: {
    title: string;
    loading: string;
    empty: string;
    emptyHint: string;
    collapse: string;
    expand: string;
    delete: string;
    justNow: string;
    minutesAgo: string;
    hoursAgo: string;
    daysAgo: string;
    loadError: string;
    deleteError: string;
  };
  output: {
    title: string;
    newSpec: string;
    vision: string;
    users: string;
    features: string;
    flows: string;
    architecture: string;
    requirements: string;
    userCapabilities: string;
    systemBehaviors: string;
    happyPath: string;
    errorPath: string;
    included: string;
    outOfScope: string;
    copy: string;
    copied: string;
    exporting: string;
    exportMd: string;
    exportPdf: string;
    edit: string;
    save: string;
    cancel: string;
    saving: string;
    addItem: string;
    removeItem: string;
  };
  backlog: {
    generateBtn: string;
    generating: string;
    generatingSubtitle: string;
    title: string;
    edit: string;
    epic: string;
    story: string;
    tasks: string;
    acceptanceCriteria: string;
    copyJira: string;
    copyNotion: string;
    copyGitHub: string;
    copyClickUp: string;
    copied: string;
    errorFailed: string;
    taskTypes: {
      frontend: string;
      backend: string;
      design: string;
      testing: string;
    };
  };
  apiErrors: {
    rateLimit: string;
    tooLongTemplate: string;
  };
  metrics: {
    navTitle: string;
    back: string;
    title: string;
    rangeNote: string;
    generations: string;
    errorRate: string;
    errorsCount: string;
    estCost: string;
    estCostHint: string;
    avgLatency: string;
    cacheHitRate: string;
    cacheHitHint: string;
    byModel: string;
    modelCol: string;
    generationsCol: string;
    costCol: string;
    byKind: string;
    dailyVolume: string;
    noData: string;
    loadFailed: string;
    loadFailedHint: string;
  };
};

export const MESSAGES: Record<AppLocale, Messages> = {
  en: {
    languageName: "English",
    languageLabel: "Language",
    auth: {
      signIn: "Sign in",
      signUp: "Sign up",
      signOut: "Sign out",
      welcomeBack: "Welcome back",
      createAccount: "Create account",
      joinMessage: "Join AI Spec Forge and start generating specs in minutes",
      freeForever: "FREE FOREVER",
      email: "Email address",
      password: "Password",
      passwordHint: "Minimum 8 characters",
      confirmPassword: "Confirm password",
      emailPlaceholder: "you@example.com",
      passwordPlaceholder: "Enter your password",
      confirmPasswordPlaceholder: "Confirm your password",
      signingIn: "Signing in...",
      creatingAccount: "Creating account...",
      accountCreated: "Account created!",
      accountCreatedDesc:
        "Check your email for a confirmation link, then you will be able to sign in. Redirecting in 2 seconds...",
      noAccount: "Do not have an account?",
      haveAccount: "Already have an account?",
      passwordsDoNotMatch: "Passwords do not match",
      genericError: "An error occurred",
    },
    landing: {
      badge: "POWERED BY CLAUDE",
      title: "AI Spec Forge",
      h1Before: "Convert any idea into a complete",
      h1Accent: "technical specification",
      h1After: "in minutes",
      subtitle:
        "Convert any product idea into a complete technical specification in minutes.",
      benefit1Title: "Ready in minutes",
      benefit1Desc:
        "From idea to complete technical spec without hours of documentation.",
      benefit2Title: "Structure ready for devs",
      benefit2Desc:
        "Generate features, architecture, acceptance criteria, and API flows.",
      benefit3Title: "Private history",
      benefit3Desc:
        "All your specs are saved securely and synced across devices.",
      ctaSignIn: "Sign in",
      ctaSignUp: "Create account",
      ctaHint:
        "Connect your API key · Unlimited specs · Export to .md and .pdf",
    },
    generator: {
      title: "Describe your idea",
      subtitle:
        "Convert any product idea into a complete technical specification in minutes.",
      emptyTitle: "Your specification will appear here",
      emptyHint:
        "Describe your idea above and generate a complete technical spec.",
    },
    specForm: {
      label: "Product description",
      placeholder:
        "Describe your product idea... e.g. an app for freelancers to manage invoices and track payments",
      submit: "Generate specification",
      submitting: "Generating...",
      helperLoading:
        "Claude is analyzing your idea and building the spec. This may take a few seconds...",
      errorUnexpected: "An unexpected error occurred. Please try again.",
      errorConnectionLost: "The connection was interrupted. Please try again.",
      errorGenerationFailed:
        "The specification could not be generated. Please try again.",
      errorServer:
        "Could not connect to the server. Please check your connection and try again.",
      exampleIdeasLabel: "Try an example",
      exampleIdeas: [
        {
          label: "Freelance invoicing",
          text: "A SaaS app for freelancers to create and send invoices, track payment status, set automatic payment reminders, and generate monthly income reports.",
        },
        {
          label: "Food delivery",
          text: "A mobile app for local food delivery connecting restaurants with customers. Users browse menus, place orders, track delivery in real time, and rate their experience.",
        },
        {
          label: "Fitness tracker",
          text: "A fitness tracking app where users log workouts, set weekly goals, view progress charts, and receive AI-generated training plans based on their fitness level.",
        },
        {
          label: "Team tasks",
          text: "A project management tool for small teams to create tasks, assign them to members, set deadlines, and visualize progress with a Kanban board.",
        },
      ],
      modelLabel: "AI model",
      modelTiers: { fast: "Fast", powerful: "Most capable" },
    },
    history: {
      title: "Spec History",
      loading: "Loading...",
      empty: "No specs yet.",
      emptyHint: "Generate one to get started.",
      collapse: "Collapse history",
      expand: "Expand history",
      delete: "Delete spec",
      justNow: "just now",
      minutesAgo: "m ago",
      hoursAgo: "h ago",
      daysAgo: "d ago",
      loadError: "Failed to load history",
      deleteError: "Failed to delete spec",
    },
    output: {
      title: "Technical Specification",
      newSpec: "New spec",
      vision: "Vision",
      users: "Target Users",
      features: "Features",
      flows: "User Flows",
      architecture: "Architecture",
      requirements: "Requirements",
      userCapabilities: "User capabilities",
      systemBehaviors: "System behaviors",
      happyPath: "Happy path",
      errorPath: "Error path",
      included: "Included",
      outOfScope: "Out of scope",
      copy: "Copy",
      copied: "Copied!",
      exporting: "Exporting...",
      exportMd: "Export .md",
      exportPdf: "Export .pdf",
      edit: "Edit",
      save: "Save",
      cancel: "Cancel",
      saving: "Saving...",
      addItem: "Add item",
      removeItem: "Remove",
    },
    backlog: {
      generateBtn: "Generate backlog",
      generating: "Generating backlog...",
      generatingSubtitle:
        "We're building your backlog, this may take a few seconds.",
      title: "Executable Backlog",
      edit: "Edit backlog",
      epic: "Epic",
      story: "User Story",
      tasks: "Technical Tasks",
      acceptanceCriteria: "Acceptance Criteria",
      copyJira: "Jira",
      copyNotion: "Notion",
      copyGitHub: "GitHub",
      copyClickUp: "ClickUp",
      copied: "Copied!",
      errorFailed: "Could not generate the backlog. Please try again.",
      taskTypes: {
        frontend: "Frontend",
        backend: "Backend",
        design: "Design",
        testing: "Testing",
      },
    },
    apiErrors: {
      rateLimit:
        "You generated too many specs. Please wait a moment and try again.",
      tooLongTemplate:
        "Description cannot exceed {{max}} characters (current: {{current}}).",
    },
    metrics: {
      navTitle: "AI Spec Forge — Metrics",
      back: "Back to generator",
      title: "Generation metrics",
      rangeNote: "last {{days}} days",
      generations: "Generations",
      errorRate: "Error rate",
      errorsCount: "{{n}} errors",
      estCost: "Est. cost",
      estCostHint: "USD, estimated",
      avgLatency: "Avg latency",
      cacheHitRate: "Cache hit rate",
      cacheHitHint: "of successful gens",
      byModel: "By model",
      modelCol: "Model",
      generationsCol: "Generations",
      costCol: "Est. cost",
      byKind: "By kind",
      dailyVolume: "Daily volume (last {{days}} days)",
      noData: "No data",
      loadFailed: "Couldn't load metrics.",
      loadFailedHint:
        "Ensure SUPABASE_SERVICE_ROLE_KEY is set and the generation_events table exists.",
    },
  },
  es: {
    languageName: "Español",
    languageLabel: "Idioma",
    auth: {
      signIn: "Iniciar sesión",
      signUp: "Crear cuenta",
      signOut: "Cerrar sesión",
      welcomeBack: "Bienvenido de nuevo",
      createAccount: "Crear cuenta",
      joinMessage: "Únete a AI Spec Forge y empieza a generar specs en minutos",
      freeForever: "GRATIS PARA SIEMPRE",
      email: "Correo electrónico",
      password: "Contraseña",
      passwordHint: "Mínimo 8 caracteres",
      confirmPassword: "Confirmar contraseña",
      emailPlaceholder: "tu@correo.com",
      passwordPlaceholder: "Ingresa tu contraseña",
      confirmPasswordPlaceholder: "Confirma tu contraseña",
      signingIn: "Iniciando sesión...",
      creatingAccount: "Creando cuenta...",
      accountCreated: "¡Cuenta creada!",
      accountCreatedDesc:
        "Revisa tu correo para confirmar la cuenta y luego podrás iniciar sesión. Redirigiendo en 2 segundos...",
      noAccount: "¿No tienes cuenta?",
      haveAccount: "¿Ya tienes cuenta?",
      passwordsDoNotMatch: "Las contraseñas no coinciden",
      genericError: "Ocurrió un error",
    },
    landing: {
      badge: "IMPULSADO POR CLAUDE",
      title: "AI Spec Forge",
      h1Before: "Convierte cualquier idea en una",
      h1Accent: "especificación técnica",
      h1After: "lista para devs",
      subtitle:
        "Convierte cualquier idea de producto en una especificación técnica completa en minutos.",
      benefit1Title: "Listo en minutos",
      benefit1Desc:
        "De idea a spec técnica completa sin horas de documentación.",
      benefit2Title: "Estructura lista para devs",
      benefit2Desc:
        "Genera funcionalidades, arquitectura, criterios de aceptación y flujos de API.",
      benefit3Title: "Historial privado",
      benefit3Desc:
        "Tus specs se guardan de forma segura y se sincronizan entre dispositivos.",
      ctaSignIn: "Iniciar sesión",
      ctaSignUp: "Crear cuenta",
      ctaHint: "Conecta tu API key · Specs ilimitadas · Exporta a .md y .pdf",
    },
    generator: {
      title: "Describe tu idea",
      subtitle:
        "Convierte cualquier idea de producto en una especificación técnica completa en minutos.",
      emptyTitle: "Tu especificación aparecerá aquí",
      emptyHint:
        "Describe tu idea arriba y genera una especificación técnica completa.",
    },
    specForm: {
      label: "Descripción del producto",
      placeholder:
        "Describe tu idea de producto... ej. una app para freelancers que gestione facturas y pagos",
      submit: "Generar especificación",
      submitting: "Generando...",
      helperLoading:
        "Claude está analizando tu idea y construyendo la spec. Esto puede tardar unos segundos...",
      errorUnexpected: "Ocurrió un error inesperado. Intenta nuevamente.",
      errorConnectionLost:
        "La conexión se interrumpió. Por favor, intenta de nuevo.",
      errorGenerationFailed:
        "No se pudo generar la especificación. Por favor, intenta de nuevo.",
      errorServer:
        "No se pudo conectar con el servidor. Verifica tu conexión e inténtalo nuevamente.",
      exampleIdeasLabel: "Prueba un ejemplo",
      exampleIdeas: [
        {
          label: "Facturación freelance",
          text: "Una app SaaS para freelancers que permite crear y enviar facturas, rastrear pagos, configurar recordatorios automáticos y generar reportes de ingresos mensuales.",
        },
        {
          label: "Delivery de comida",
          text: "Una app móvil de delivery local que conecta restaurantes con clientes. Los usuarios exploran menús, hacen pedidos, rastrean su entrega en tiempo real y califican su experiencia.",
        },
        {
          label: "Fitness tracker",
          text: "Una app de fitness donde los usuarios registran entrenamientos, establecen metas semanales, visualizan su progreso y reciben planes de entrenamiento generados por IA según su nivel.",
        },
        {
          label: "Gestión de tareas",
          text: "Una herramienta de gestión de proyectos para equipos pequeños que permite crear tareas, asignarlas a miembros, establecer fechas límite y visualizar el progreso con un tablero Kanban.",
        },
      ],
      modelLabel: "Modelo de IA",
      modelTiers: { fast: "Rápido", powerful: "Más capaz" },
    },
    history: {
      title: "Historial de specs",
      loading: "Cargando...",
      empty: "Aún no tienes specs.",
      emptyHint: "Genera una para comenzar.",
      collapse: "Colapsar historial",
      expand: "Expandir historial",
      delete: "Eliminar spec",
      justNow: "justo ahora",
      minutesAgo: "m",
      hoursAgo: "h",
      daysAgo: "d",
      loadError: "No se pudo cargar el historial",
      deleteError: "No se pudo eliminar la spec",
    },
    output: {
      title: "Especificación técnica",
      newSpec: "Nueva spec",
      vision: "Visión",
      users: "Usuarios objetivo",
      features: "Funcionalidades",
      flows: "Flujos de usuario",
      architecture: "Arquitectura",
      requirements: "Requisitos",
      userCapabilities: "Capacidades del usuario",
      systemBehaviors: "Comportamientos del sistema",
      happyPath: "Flujo feliz",
      errorPath: "Ruta de error",
      included: "Incluido",
      outOfScope: "Fuera de alcance",
      copy: "Copiar",
      copied: "¡Copiado!",
      exporting: "Exportando...",
      exportMd: "Exportar .md",
      exportPdf: "Exportar .pdf",
      edit: "Editar",
      save: "Guardar",
      cancel: "Cancelar",
      saving: "Guardando...",
      addItem: "Agregar",
      removeItem: "Quitar",
    },
    backlog: {
      generateBtn: "Generar backlog",
      generating: "Generando backlog...",
      generatingSubtitle:
        "Estamos trabajando en tu backlog, esto puede tomar unos segundos.",
      title: "Backlog Ejecutable",
      edit: "Editar backlog",
      epic: "Épica",
      story: "Historia de Usuario",
      tasks: "Tareas Técnicas",
      acceptanceCriteria: "Criterios de Aceptación",
      copyJira: "Jira",
      copyNotion: "Notion",
      copyGitHub: "GitHub",
      copyClickUp: "ClickUp",
      copied: "¡Copiado!",
      errorFailed:
        "No se pudo generar el backlog. Por favor, intenta de nuevo.",
      taskTypes: {
        frontend: "Frontend",
        backend: "Backend",
        design: "Diseño",
        testing: "Pruebas",
      },
    },
    apiErrors: {
      rateLimit:
        "Has generado demasiadas especificaciones. Espera un momento e inténtalo de nuevo.",
      tooLongTemplate:
        "La descripción no puede superar los {{max}} caracteres (actual: {{current}}).",
    },
    metrics: {
      navTitle: "AI Spec Forge — Métricas",
      back: "Volver al generador",
      title: "Métricas de generación",
      rangeNote: "últimos {{days}} días",
      generations: "Generaciones",
      errorRate: "Tasa de error",
      errorsCount: "{{n}} errores",
      estCost: "Costo est.",
      estCostHint: "USD, estimado",
      avgLatency: "Latencia prom.",
      cacheHitRate: "Tasa de cache hit",
      cacheHitHint: "de generaciones exitosas",
      byModel: "Por modelo",
      modelCol: "Modelo",
      generationsCol: "Generaciones",
      costCol: "Costo est.",
      byKind: "Por tipo",
      dailyVolume: "Volumen diario (últimos {{days}} días)",
      noData: "Sin datos",
      loadFailed: "No se pudieron cargar las métricas.",
      loadFailedHint:
        "Asegurate de que SUPABASE_SERVICE_ROLE_KEY esté configurada y exista la tabla generation_events.",
    },
  },
};

export function getMessages(locale: AppLocale): Messages {
  return MESSAGES[locale] ?? MESSAGES[DEFAULT_LOCALE];
}
