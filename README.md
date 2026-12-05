# Multi Selector Dinámico — Configurador de Variantes E-Commerce (React / WooCommerce)

> Proyecto de **Pixelia Web** · E-Commerce, Optimización de Conversión y Plugins a Medida ([pixeliaweb.netlify.app](https://pixeliaweb.netlify.app/#inicio))

**Problema:** Las tiendas online en WordPress y WooCommerce suelen usar menús desplegables nativos poco intuitivos para productos con múltiples atributos (tallas, colores, acabados, cantidades), lo que genera fricción y abandono en la página de producto.

**Solución:** Mini-aplicación en React basada en arquitectura *Data-Driven UI* que renderiza selectores dinámicos reactivos a partir de esquemas JSON por producto (`src/schema/`). Compila con Vite en nombres de archivo fijos (`dist/bundle.js` y `dist/style.css`) listos para incrustarse directamente mediante un plugin PHP en WooCommerce o desplegarse de forma independiente.

**Tecnologías:** React 18, Tailwind CSS, Vite, JavaScript (ES6+), Arquitectura Data-Driven (JSON Schema), Integración WordPress / WooCommerce.

**Resultado / Valor:** Moderniza la experiencia de compra en tiendas con variantes complejas, reemplazando selectores rígidos por una interfaz visual rápida orientada a aumentar la conversión.

**Despliegue:**
- **Demo en vivo:** [selector-react-cvsmotion.netlify.app](https://selector-react-cvsmotion.netlify.app/)
- **Despliegue en un comando:** `npm run build && npx netlify deploy --prod --dir=dist`

**¿Quieres modernizar tu tienda WooCommerce o e-commerce con selectores a medida?** Contáctame en [pixeliaweb.netlify.app](https://pixeliaweb.netlify.app) · [crisman.dev@gmail.com](mailto:crisman.dev@gmail.com)

---

## Uso local

```bash
npm install
npm run dev    # Vista previa local
npm run build  # Genera dist/bundle.js y dist/style.css listos para WordPress/WooCommerce
```
