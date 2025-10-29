
'use server';

/**
 * @fileOverview A service to simulate web searches for external context.
 * In a real-world application, this would connect to a proper search API
 * like Google, Bing, Tavily, etc., using an API key from environment variables.
 */

/**
 * Performs a simulated web search based on a query.
 * @param query The search query string.
 * @returns A string summarizing the simulated search results.
 */
export async function searchWeb(query: string): Promise<string> {
  console.log(`[Search Service] Performing simulated search for: "${query}"`);

  // Simulate latency of a real API call
  await new Promise(resolve => setTimeout(resolve, 750));

  const lowerCaseQuery = query.toLowerCase();

  // Simulated database of search results
  if (lowerCaseQuery.includes('retail') || lowerCaseQuery.includes('minorista')) {
    return "Los informes económicos del último trimestre indican una contracción del 8% en el sector minorista debido a la alta inflación y una disminución en la confianza del consumidor. Los consumidores están priorizando bienes esenciales sobre artículos de lujo.";
  }
  if (lowerCaseQuery.includes('fintech') || lowerCaseQuery.includes('financier')) {
    return "El sector fintech está experimentando una consolidación. La inversión de capital de riesgo ha disminuido un 30% interanual. La competencia se ha intensificado en los segmentos de pagos y préstamos, con un enfoque regulatorio creciente en la protección de datos.";
  }
  if (lowerCaseQuery.includes('health') || lowerCaseQuery.includes('salud')) {
    return "La telemedicina sigue creciendo, pero a un ritmo más lento que durante la pandemia. La inteligencia artificial para el diagnóstico está ganando tracción, y la interoperabilidad de los datos de salud sigue siendo un desafío clave en la industria.";
  }
  if (lowerCaseQuery.includes('benchmark')) {
    if(lowerCaseQuery.includes('cac') && lowerCaseQuery.includes('saas')) {
        return "El benchmark de CAC para startups SaaS en etapa de crecimiento es de $150. Empresas líderes del sector tienen un CAC inferior a $100.";
    }
    if(lowerCaseQuery.includes('ltv') && lowerCaseQuery.includes('saas')) {
        return "El benchmark para el ratio LTV:CAC en SaaS es de 3:1. Ratios superiores a 5:1 se consideran excelentes.";
    }
     if(lowerCaseQuery.includes('churn') && lowerCaseQuery.includes('saas')) {
        return "La tasa de churn mensual aceptable para SaaS B2B es del 1-2%. Para SaaS B2C, puede ser más alta, en torno al 3-5%.";
    }
    return "No se encontraron benchmarks específicos. Los datos de mercado sugieren que la eficiencia operativa ha disminuido en promedio un 5% en el último año en este sector.";
  }


  // Generic fallback response
  return "No se encontraron noticias de mercado particularmente relevantes para la consulta específica. El clima económico general es de incertidumbre, con tasas de interés elevadas que afectan la inversión empresarial.";
}
