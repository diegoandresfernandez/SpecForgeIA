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
    email: string;
    password: string;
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
    subtitle: string;
    benefit1Title: string;
    benefit1Desc: string;
    benefit2Title: string;
    benefit2Desc: string;
    benefit3Title: string;
    benefit3Desc: string;
    ctaSignIn: string;
    ctaSignUp: string;
  };
  generator: {
    title: string;
    subtitle: string;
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
  };
  apiErrors: {
    rateLimit: string;
    tooLongTemplate: string;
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
      welcomeBack: "Welcome back to AI Spec Forge",
      createAccount: "Create account",
      joinMessage: "Join AI Spec Forge and start generating specs in minutes",
      email: "Email address",
      password: "Password",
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
      badge: "AI-powered spec generation",
      title: "AI Spec Forge",
      subtitle:
        "Convert any product idea into a complete technical specification in minutes.",
      benefit1Title: "Ready in minutes",
      benefit1Desc: "From idea to complete technical spec without hours of documentation.",
      benefit2Title: "Structure ready for devs",
      benefit2Desc: "Generate features, architecture, acceptance criteria, and API flows.",
      benefit3Title: "Private history",
      benefit3Desc:
        "All your specs are saved securely and synced across devices.",
      ctaSignIn: "Sign in",
      ctaSignUp: "Create account",
    },
    generator: {
      title: "Describe your idea",
      subtitle:
        "Convert any product idea into a complete technical specification in minutes.",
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
    },
    apiErrors: {
      rateLimit: "You generated too many specs. Please wait a moment and try again.",
      tooLongTemplate:
        "Description cannot exceed {{max}} characters (current: {{current}}).",
    },
  },
  es: {
    languageName: "Español",
    languageLabel: "Idioma",
    auth: {
      signIn: "Iniciar sesión",
      signUp: "Crear cuenta",
      signOut: "Cerrar sesión",
      welcomeBack: "Bienvenido de nuevo a AI Spec Forge",
      createAccount: "Crear cuenta",
      joinMessage: "Únete a AI Spec Forge y empieza a generar specs en minutos",
      email: "Correo electrónico",
      password: "Contraseña",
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
      badge: "Generación de specs con IA",
      title: "AI Spec Forge",
      subtitle:
        "Convierte cualquier idea de producto en una especificación técnica completa en minutos.",
      benefit1Title: "Listo en minutos",
      benefit1Desc: "De idea a spec técnica completa sin horas de documentación.",
      benefit2Title: "Estructura lista para devs",
      benefit2Desc:
        "Genera funcionalidades, arquitectura, criterios de aceptación y flujos de API.",
      benefit3Title: "Historial privado",
      benefit3Desc:
        "Tus specs se guardan de forma segura y se sincronizan entre dispositivos.",
      ctaSignIn: "Iniciar sesión",
      ctaSignUp: "Crear cuenta",
    },
    generator: {
      title: "Describe tu idea",
      subtitle:
        "Convierte cualquier idea de producto en una especificación técnica completa en minutos.",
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
      errorConnectionLost: "La conexión se interrumpió. Por favor, intenta de nuevo.",
      errorGenerationFailed:
        "No se pudo generar la especificación. Por favor, intenta de nuevo.",
      errorServer:
        "No se pudo conectar con el servidor. Verifica tu conexión e inténtalo nuevamente.",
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
    },
    apiErrors: {
      rateLimit:
        "Has generado demasiadas especificaciones. Espera un momento e inténtalo de nuevo.",
      tooLongTemplate:
        "La descripción no puede superar los {{max}} caracteres (actual: {{current}}).",
    },
  },
};

export function getMessages(locale: AppLocale): Messages {
  return MESSAGES[locale] ?? MESSAGES[DEFAULT_LOCALE];
}
