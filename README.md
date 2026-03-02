# 🏦 Sistema de Gestión - BancoEstado (Panel Ejecutivo)

> **Tagline:** "Construyendo experiencias digitales desde la empatía y la creatividad"

Este proyecto consiste en un sistema Full-Stack (Node.js + Vanilla JS) diseñado para que los ejecutivos del BancoEstado gestionen cuentas RUT y cuentas de Ahorro de sus clientes de manera eficiente y segura.

---

## 🚀 Funcionalidades Principales

El sistema cumple con todos los requerimientos técnicos de la **Parte 2** del proyecto:

### 👤 Gestión de Clientes
* **Alta Flexible:** Permite crear clientes nuevos asociados a una Cuenta RUT o directamente con una Cuenta de Ahorro.
* **Inteligencia de Datos:** Si se intenta crear un cliente con un RUT ya existente, el sistema lo detecta y permite añadirle una Cuenta RUT si no la tenía, o bloquea la duplicidad si ya existe.
* **Eliminación Segura:** Opción de eliminar un cliente completo con todas sus cuentas vinculadas.

### 💳 Gestión de Cuentas
* **Cuenta RUT:** Creación, depósitos, giros y eliminación individual.
* **Cuentas de Ahorro:** Creación de múltiples cuentas por cliente con alias personalizados, depósitos, giros y eliminación individual.
* **Filtros Dinámicos:** Vista rápida para listar únicamente clientes que poseen Cuenta RUT activa.

### 🛡️ Reglas de Negocio Implementadas
* Un cliente no puede existir sin al menos una cuenta (RUT o Ahorro).
* Al eliminar la última cuenta disponible de un cliente, este se elimina automáticamente del sistema para mantener la integridad del JSON.

---

## 🛠️ Tecnologías Utilizadas

* **Backend:** Node.js (Express)
* **Persistencia:** Sistema de archivos (JSON) mediante el módulo `fs/promises`.
* **Frontend:** HTML5, CSS3 (Diseño responsivo y código de colores UX) y JavaScript Vanilla.

---

## ⚙️ Instalación y Uso

1. **Clonar el proyecto** o descargar la carpeta.
2. Abrir una terminal en la carpeta raíz.
3. Instalar dependencias:
   ```bash
   npm install
Iniciar el servidor:

Bash
node app.js
Abrir en el navegador: http://localhost:3000

🎨 Guía de Colores (UX)
Para mejorar la usabilidad del ejecutivo, se implementó una lógica de colores:

🟢 Verde: Acciones positivas (Crear, Depositar).
🟡 Amarillo: Acciones de precaución (Giros/Retiros).
🔴 Rojo: Acciones críticas (Eliminar).
🔵 Azul/Celeste: Filtros y navegación.

👩🏻‍💻 Desarrollado por Jenoveva Quijada.
