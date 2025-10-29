
export type OrganizationType = 'Startup' | 'PyME' | 'Corporación' | 'ONG';

export type Area = {
  name: string;
  subAreas: string[];
};

export const ORGANIZATIONAL_STRUCTURES: Record<OrganizationType, Area[]> = {
  'Startup': [
    {
      name: 'Estrategia y Producto',
      subAreas: ['Visión y Roadmap de Producto', 'Product-Market Fit', 'Pricing y Modelo de Negocio', 'Análisis Competitivo', 'Validación de Hipótesis'],
    },
    {
      name: 'Finanzas y Fundraising',
      subAreas: ['Gestión de Runway y Burn Rate', 'Modelado Financiero', 'Levantamiento de Capital (Seed, Serie A)', 'Cap Table y Equity', 'Métricas de Inversionistas (KPIs)'],
    },
    {
      name: 'Ingeniería y Desarrollo',
      subAreas: ['Arquitectura y Stack Tecnológico', 'Velocidad de Desarrollo (Velocity)', 'Calidad y Deuda Técnica', 'Infraestructura y DevOps', 'Seguridad de la Aplicación'],
    },
    {
      name: 'Crecimiento (Growth) y Marketing',
      subAreas: ['Adquisición de Usuarios (CAC)', 'Activación y Onboarding', 'Retención y Churn', 'Estrategia de Contenidos y SEO', 'Growth Hacking y Experimentación'],
    },
    {
      name: 'Cultura y Operaciones',
      subAreas: ['Contratación y Talento', 'Valores y Cultura Organizacional', 'Procesos Internos y Herramientas', 'Gestión de Primeros Clientes', 'Legal y Administrativo'],
    },
  ],
  'PyME': [
    {
      name: 'Finanzas y Administración',
      subAreas: ['Optimización de Flujo de Caja', 'Control de Costos y Gastos', 'Rentabilidad por Línea de Negocio', 'Acceso a Financiamiento y Crédito', 'Gestión de Cuentas por Cobrar/Pagar'],
    },
    {
      name: 'Operaciones y Logística',
      subAreas: ['Eficiencia de Procesos Internos', 'Gestión de Inventarios y Stock', 'Cadena de Suministro y Proveedores', 'Calidad del Producto/Servicio', 'Logística y Distribución'],
    },
    {
      name: 'Comercial y Ventas',
      subAreas: ['Estrategia y Canales de Venta', 'Gestión de Equipo de Ventas', 'Fidelización y Retención de Clientes', 'Servicio al Cliente y Soporte', 'Gestión de Precios y Descuentos'],
    },
    {
      name: 'Marketing y Digitalización',
      subAreas: ['Estrategia de Marketing Digital', 'Presencia en Línea y Redes Sociales', 'Adopción de Tecnología (CRM, ERP)', 'Generación de Leads', 'E-commerce y Ventas Online'],
    },
    {
      name: 'Recursos Humanos y Cultura',
      subAreas: ['Gestión del Talento y Retención', 'Clima Laboral y Cultura', 'Capacitación y Desarrollo', 'Cumplimiento Laboral', 'Estructura Organizacional'],
    },
  ],
  'Corporación': [
    {
      name: 'Finanzas Corporativas',
      subAreas: ['Planificación Financiera (FP&A)', 'Salud Financiera y Ratios', 'Tesorería y Gestión de Riesgos', 'Relación con Inversionistas', 'Fusiones y Adquisiciones (M&A)'],
    },
    {
      name: 'Operaciones y Cadena de Suministro',
      subAreas: ['Excelencia Operacional (Lean, Six Sigma)', 'Gestión de la Cadena de Suministro Global', 'Transformación Digital de Operaciones', 'Planificación de la Demanda (S&OP)', 'Riesgo Operativo'],
    },
    {
      name: 'Estrategia, Marketing y Ventas',
      subAreas: ['Planificación Estratégica a Largo Plazo', 'Inteligencia de Mercado y Competencia', 'Gestión de Marca (Branding)', 'Estrategia Go-to-Market Multicanal', 'Gobierno de OKRs y KPIs'],
    },
    {
      name: 'Recursos Humanos y Talento Global',
      subAreas: ['Gestión del Talento y Sucesión', 'Cultura y Engagement a Escala', 'Compensación y Beneficios', 'Transformación Organizacional', 'Diversidad e Inclusión'],
    },
    {
      name: 'Tecnología y Datos',
      subAreas: ['Gobierno de TI y Arquitectura Empresarial', 'Ciberseguridad y Cumplimiento', 'Estrategia de Datos y Analytics', 'Innovación Tecnológica (IA, ML)', 'Gestión de Sistemas (ERP, CRM)'],
    },
    {
      name: 'Legal y Cumplimiento (Compliance)',
      subAreas: ['Gobierno Corporativo', 'Cumplimiento Regulatorio (SOX, GDPR)', 'Gestión de Contratos', 'Riesgo Legal y Litigios', 'Propiedad Intelectual'],
    },
  ],
  'ONG': [
    {
      name: 'Sostenibilidad Financiera y Fondos',
      subAreas: ['Estrategia de Recaudación de Fondos (Fundraising)', 'Gestión de Donantes y Filántropos', 'Postulación a Subvenciones (Grants)', 'Generación de Ingresos Propios', 'Transparencia Financiera'],
    },
    {
      name: 'Programas y Medición de Impacto',
      subAreas: ['Diseño de Programas (Teoría del Cambio)', 'Implementación y Operación de Proyectos', 'Monitoreo y Evaluación de Impacto (M&E)', 'Gestión de Beneficiarios', 'Calidad y Estándares de Intervención'],
    },
    {
      name: 'Gobernanza y Estrategia',
      subAreas: ['Planificación Estratégica de la Misión', 'Gestión del Directorio y Comités', 'Cumplimiento Legal y Normativo de ONG', 'Rendición de Cuentas (Accountability)', 'Gestión de Riesgos Organizacionales'],
    },
    {
      name: 'Comunidad y Alianzas',
      subAreas: ['Gestión de Voluntariado', 'Comunicación y Engagement con la Comunidad', 'Alianzas Estratégicas y Redes', 'Incidencia Pública y Advocacy', 'Relaciones con Stakeholders'],
    },
    {
      name: 'Operaciones y Administración',
      subAreas: ['Gestión de Recursos y Presupuesto', 'Administración y Finanzas Internas', 'Adopción de Tecnología para ONG', 'Gestión de Talento y Cultura Interna', 'Procesos y Eficiencia Operativa'],
    },
  ],
};
