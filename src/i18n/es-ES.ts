// All visible interface text for Spanish (Spain).
// To add another language, copy this file and keep the same keys.
export const strings = {
  nav: {
    label: 'Navegación principal',
    calculator: 'Calculadora',
    howItWorks: 'Cómo funciona',
    calculators: 'Calculadoras',
    faq: 'Preguntas',
    skipToContent: 'Saltar al contenido',
  },
  theme: {
    toggle: 'Cambiar tema claro u oscuro',
    light: 'Tema claro',
    dark: 'Tema oscuro',
  },
  calc: {
    regionLabel: 'Calculadora',
    expressionLabel: 'Operación',
    resultLabel: 'Resultado',
    placeholder: '0',
    keypadLabel: 'Teclado de la calculadora',
    keys: {
      clear: 'Borrar todo',
      backspace: 'Borrar último carácter',
      openParen: 'Abrir paréntesis',
      closeParen: 'Cerrar paréntesis',
      divide: 'Dividir',
      multiply: 'Multiplicar',
      subtract: 'Restar',
      add: 'Sumar',
      percent: 'Porcentaje',
      decimal: 'Coma decimal',
      equals: 'Calcular resultado',
    },
    copy: 'Copiar resultado',
    copied: 'Copiado',
    copyFailed: 'No se ha podido copiar',
    nothingToCopy: 'No hay resultado para copiar',
    errors: {
      DIV_ZERO: 'No se puede dividir entre cero',
      UNCLOSED_PAREN: 'Falta cerrar un paréntesis',
      UNOPENED_PAREN: 'Hay un paréntesis sin abrir',
      INCOMPLETE: 'La operación está incompleta',
      OVERFLOW: 'El resultado es demasiado grande',
      TOO_LONG: 'La operación es demasiado larga',
      INVALID: 'La operación no es válida',
    },
  },
  history: {
    title: 'Historial',
    empty: 'Tus cálculos aparecerán aquí.',
    clear: 'Borrar historial',
    reuse: 'Usar de nuevo:',
    sessionOnly: 'El historial no se guardará al cerrar la página.',
  },
  footer: {
    legal: 'Información legal',
    legalNotice: 'Aviso legal',
    privacy: 'Privacidad',
    cookies: 'Cookies',
    note: 'Los cálculos se hacen en tu navegador. No se envían a ningún servidor.',
  },
  common: {
    comingSoon: 'Próximamente',
  },
} as const;

export type ErrorCode = keyof typeof strings.calc.errors;
