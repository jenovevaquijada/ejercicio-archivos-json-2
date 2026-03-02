document.addEventListener('DOMContentLoaded', cargarClientes);

// 1. CARGAR DATOS
async function cargarClientes() {
    const res = await fetch('/api/clientes');
    const clientes = await res.json();
    dibujarClientes(clientes);
}

// 2. FILTRAR (Parte 2 del PDF)
async function cargarClientesConRut() {
    const res = await fetch('/api/clientes');
    const clientes = await res.json();
    const filtrados = clientes.filter(c => c.cuentaRut);
    dibujarClientes(filtrados);
}

// 3. DIBUJAR EN PANTALLA (Función centralizada)
function dibujarClientes(lista) {
    const contenedor = document.getElementById('lista-clientes');
    contenedor.innerHTML = '';

    lista.forEach(c => {
        // Generamos el HTML de las cuentas de ahorro
        let ahorrosHTML = (c.cuentasAhorro || []).map(a => `
            <div style="background:#eef; padding:5px; margin-top:5px; border-radius:4px; display: flex; justify-content: space-between; align-items: center;">
                <span>${a.alias}: $${a.saldo}</span>
                <div>
                    <button onclick="operacion('${c.rut}', 'giro', ${a.id})" class="btn-warning">💸</button>
                    <button onclick="operacion('${c.rut}', 'deposito', ${a.id})" class="btn-success">💰</button>
                    <button onclick="eliminarAhorro('${c.rut}', ${a.id})" class="btn-danger">❌</button>
                </div>
            </div>
        `).join('');

        // Generamos la tarjeta del cliente
        contenedor.innerHTML += `
            <div class="cliente-item card" style="border: 1px solid #ccc; padding: 15px; margin-bottom: 10px; border-radius: 8px;">
                <h4>👤 ${c.nombre} (${c.rut})</h4>
                
                ${c.cuentaRut ? `
                    <p>💳 <strong>Cuenta RUT: $${c.cuentaRut.saldo}</strong> 
                       <button onclick="operacion('${c.rut}', 'giro', 'rut')" class="btn-warning">💸 Giro</button>
                       <button onclick="operacion('${c.rut}', 'deposito', 'rut')" class="btn-success">💰 Dep.</button>
                       <button onclick="eliminarCuentaRut('${c.rut}')" class="btn-danger">Eliminar RUT</button>
                    </p>
                ` : '<p style="color: gray;">⚠️ Sin Cuenta RUT</p>'}

                <h5>📈 Cuentas Ahorro:</h5>
                ${ahorrosHTML || '<small>Sin cuentas de ahorro</small>'}

                <hr>
                <button onclick="eliminarCliente('${c.rut}')" class="btn-danger" style="width:100%; margin-top:10px;">🗑️ ELIMINAR CLIENTE COMPLETO</button>
            </div>
        `;
    });
}

// 4. OPERACIONES (Giros/Depósitos)
async function operacion(rut, tipo, cuentaId) {
    const monto = prompt(`Ingrese monto para ${tipo}:`);
    if (!monto || isNaN(monto)) return;

    try {
        const res = await fetch('/api/movimiento', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rut, tipo, monto, cuentaId })
        });
        const data = await res.json();
        alert(res.ok ? "✅ " + data.mensaje : "❌ " + data.error);
        if (res.ok) cargarClientes(); 
    } catch (err) {
        alert("Error de conexión");
    }
}

// 5. ELIMINACIONES
async function eliminarCliente(rut) {
    if (!confirm("⚠️ ¿Eliminar al cliente y TODAS sus cuentas?")) return;
    const res = await fetch(`/api/clientes/${rut}`, { method: 'DELETE' });
    const data = await res.json();
    alert(data.mensaje);
    cargarClientes();
}

async function eliminarCuentaRut(rut) {
    if (!confirm("¿Eliminar la Cuenta RUT?")) return;
    const res = await fetch(`/api/clientes/${rut}/rut`, { method: 'DELETE' });
    const data = await res.json();
    alert(data.mensaje);
    cargarClientes();
}

async function eliminarAhorro(rut, id) {
    if (!confirm("¿Eliminar esta cuenta de ahorro?")) return;
    const res = await fetch(`/api/clientes/${rut}/ahorro/${id}`, { method: 'DELETE' });
    const data = await res.json();
    alert(data.mensaje);
    cargarClientes();
}

// 6. AGREGAR AHORRO
async function agregarCuentaAhorro() {
    const rut = document.getElementById('rut-ahorro').value.trim(); 
    const alias = document.getElementById('alias-ahorro').value;
    const saldo = document.getElementById('saldo-ahorro').value;

    if (!rut) return alert("⚠️ Escribe el RUT");

    const res = await fetch(`/api/clientes/${rut}/ahorro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alias, saldo })
    });
    const data = await res.json();
    if (res.ok) {
        alert("✅ " + data.mensaje);
        cargarClientes();
    } else {
        alert("❌ Error: " + data.error);
    }
}

// 7. AGREGAR CLIENTE
async function agregarCliente() {
    const rutInput = document.getElementById('rut');
    const nombreInput = document.getElementById('nombre');
    const saldoInput = document.getElementById('saldo');

    const rut = rutInput.value.trim();
    const nombre = nombreInput.value.trim();
    const saldo = saldoInput.value;

    if (!rut || !nombre) {
        return alert("⚠️ Por favor, completa el RUT y el Nombre del cliente.");
    }

    try {
        const res = await fetch('/api/clientes/rut', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rut, nombre, saldo })
        });

        const data = await res.json();
        
        if (res.ok) {
            alert("✅ " + data.mensaje);
            cargarClientes(); 
            rutInput.value = '';
            nombreInput.value = '';
            saldoInput.value = '';
        } else {
            alert("❌ Error: " + data.error);
        }
    } catch (error) {
        alert("Error de conexión con el servidor");
    }
}

async function crearClienteConAhorro() {
    const rut = document.getElementById('rut').value.trim();
    const nombre = document.getElementById('nombre').value.trim();
    const saldo = document.getElementById('saldo').value;

    if (!rut || !nombre) return alert("⚠️ Se necesita RUT y Nombre para crear un cliente nuevo.");

    const alias = prompt("Ingrese un alias para la cuenta de ahorro (ej: Ahorro Vivienda):");
    if (!alias) return; 

    try {
        const res = await fetch('/api/clientes/nuevo-ahorro', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                rut: rut, 
                nombre: nombre, 
                alias: alias, 
                saldoAhorro: saldo 
            })
        });

        const data = await res.json();

        if (res.ok) {
            alert("✅ " + data.mensaje);
            cargarClientes();
            document.getElementById('rut').value = '';
            document.getElementById('nombre').value = '';
            document.getElementById('saldo').value = '';
        } else {
            alert("❌ Error: " + data.error);
        }
    } catch (error) {
        alert("Error de conexión");
    }
}