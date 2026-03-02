const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PATH_CLIENTES = path.join(__dirname, 'clientes.json');

async function leer() {
    try {
        const data = await fs.readFile(PATH_CLIENTES, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        console.log("Creando nuevo archivo de clientes...");
        return [];
    }
}

async function escribir(datos) {
    await fs.writeFile(PATH_CLIENTES, JSON.stringify(datos, null, 2));
}

app.get('/api/clientes', async (req, res) => {
    const clientes = await leer();
    res.json(clientes);
});

app.post('/api/clientes/rut', async (req, res) => {
    const { rut, nombre, saldo } = req.body;
    let clientes = await leer();
    const index = clientes.findIndex(c => c.rut === rut);

    // 1. Si el cliente EXISTE
    if (index !== -1) {
        // REGLA DE SEGURIDAD: Si ya tiene cuenta RUT, NO dejamos sobreescribir
        if (clientes[index].cuentaRut && clientes[index].cuentaRut.saldo !== undefined) {
            return res.status(400).json({ 
                error: `¡Advertencia! El cliente ${clientes[index].nombre} ya tiene una Cuenta RUT con $${clientes[index].cuentaRut.saldo}. No se puede duplicar.` 
            });
        }

        // Si existe (por ejemplo, solo tenía ahorros) pero NO tenía cuenta RUT:
        clientes[index].cuentaRut = { saldo: Number(saldo) || 0 };
        await escribir(clientes);
        return res.json({ mensaje: "Cuenta RUT vinculada exitosamente al cliente existente." });
    } 
    
    // 2. Si el cliente NO EXISTE (Es nuevo total)
    else {
        clientes.push({
            rut,
            nombre,
            cuentaRut: { saldo: Number(saldo) || 0 },
            cuentasAhorro: []
        });
        await escribir(clientes);
        return res.json({ mensaje: "Cliente nuevo y Cuenta RUT creados con éxito." });
    }
});

app.post('/api/clientes/:rut/ahorro', async (req, res) => {
    const { rut } = req.params;
    const { alias, saldo } = req.body;
    let clientes = await leer();
    const index = clientes.findIndex(c => c.rut === rut);
    if (index !== -1) {
        clientes[index].cuentasAhorro.push({
            id: Date.now(),
            alias: alias || "Ahorro",
            saldo: Number(saldo)
        });
        await escribir(clientes);
        res.json({ mensaje: "Cuenta de ahorro añadida" });
    } else {
        res.status(404).json({ error: "Cliente no encontrado" });
    }
});

app.post('/api/movimiento', async (req, res) => {
    const { rut, tipo, monto, cuentaId } = req.body;
    
    try {
        let clientes = await leer();
        const index = clientes.findIndex(c => c.rut === rut);
        
        if (index === -1) return res.status(404).json({ error: "RUT no encontrado" });

        let cliente = clientes[index];
        let montoNum = Number(monto);

        if (cuentaId === 'rut') {
            if (tipo === 'giro' && cliente.cuentaRut.saldo < montoNum) {
                return res.status(400).json({ error: "Saldo insuficiente" });
            }
            cliente.cuentaRut.saldo += (tipo === 'deposito' ? montoNum : -montoNum);
        } else {
            const ahorroIdx = cliente.cuentasAhorro.findIndex(a => a.id == cuentaId);
            if (ahorroIdx === -1) return res.status(404).json({ error: "Cuenta no existe" });
            
            if (tipo === 'giro' && cliente.cuentasAhorro[ahorroIdx].saldo < montoNum) {
                return res.status(400).json({ error: "Saldo insuficiente en ahorro" });
            }
            cliente.cuentasAhorro[ahorroIdx].saldo += (tipo === 'deposito' ? montoNum : -montoNum);
        }

        await escribir(clientes);
        res.json({ mensaje: "Operación realizada con éxito" });

    } catch (err) {
        console.error("Error detallado:", err);
        res.status(500).json({ error: "Error interno del servidor al procesar el dinero" });
    }
});

// 1. Eliminar cliente completo 
app.delete('/api/clientes/:rut', async (req, res) => {
    const { rut } = req.params;
    let clientes = await leer();
    const nuevosClientes = clientes.filter(c => c.rut !== rut);
    
    if (clientes.length === nuevosClientes.length) {
        return res.status(404).json({ error: "Cliente no encontrado" });
    }

    await escribir(nuevosClientes);
    res.json({ mensaje: "Cliente y todas sus cuentas han sido eliminados" });
});

// 2. Eliminar cuenta de AHORRO específica 
app.delete('/api/clientes/:rut/ahorro/:id', async (req, res) => {
    const { rut, id } = req.params;
    let clientes = await leer();
    const index = clientes.findIndex(c => c.rut === rut);

    if (index !== -1) {
        clientes[index].cuentasAhorro = clientes[index].cuentasAhorro.filter(a => a.id != id);
        await escribir(clientes);
        res.json({ mensaje: "Cuenta de ahorro eliminada" }); 
    } else {
        res.status(404).json({ error: "Cliente no encontrado" });
    }
});

// 3. Listar solo clientes con Cuenta RUT 
app.get('/api/clientes/con-rut', async (req, res) => {
    const clientes = await leer();
    const filtrados = clientes.filter(c => c.cuentaRut && c.cuentaRut.saldo !== undefined); 
    res.json(filtrados);
});

async function eliminarCliente(rut) {
    if (!confirm("¿Estás segura de eliminar este cliente y TODAS sus cuentas?")) return; 

    const res = await fetch(`/api/clientes/${rut}`, { method: 'DELETE' });
    if (res.ok) {
        alert("Cliente eliminado");
        cargarClientes();
    }
}

async function eliminarAhorro(rut, id) {
    if (!confirm("¿Eliminar esta cuenta de ahorro?")) return;

    const res = await fetch(`/api/clientes/${rut}/ahorro/${id}`, { method: 'DELETE' });
    if (res.ok) {
        alert("Cuenta de ahorro eliminada"); 
        cargarClientes();
    }
}

app.delete('/api/clientes/:rut/rut', async (req, res) => {
    const { rut } = req.params;
    let clientes = await leer();
    const index = clientes.findIndex(c => c.rut === rut);

    if (index !== -1) {
        // Eliminamos la propiedad cuentaRut
        delete clientes[index].cuentaRut;

        // Regla del PDF: Si quedó sin cuenta RUT Y no tiene ahorros, borramos al cliente
        if (!clientes[index].cuentasAhorro || clientes[index].cuentasAhorro.length === 0) {
            clientes = clientes.filter(c => c.rut !== rut);
            await escribir(clientes);
            return res.json({ mensaje: "Cuenta RUT eliminada. Al no tener más cuentas, se eliminó al cliente." });
        }

        await escribir(clientes);
        res.json({ mensaje: "Cuenta RUT eliminada con éxito" });
    } else {
        res.status(404).json({ error: "Cliente no encontrado" });
    }
});

app.post('/api/clientes/nuevo-ahorro', async (req, res) => {
    const { rut, nombre, alias, saldoAhorro } = req.body;
    let clientes = await leer();
    
    // Si el cliente ya existe, avisamos que debe usar la otra función
    if (clientes.some(c => c.rut === rut)) {
        return res.status(400).json({ error: "El cliente ya existe. Use 'Añadir Ahorro' abajo." });
    }

    clientes.push({
        rut,
        nombre,
        cuentasAhorro: [{
            id: Date.now(),
            alias: alias || "Ahorro Inicial",
            saldo: Number(saldoAhorro) || 0
        }]
        // Aquí no creamos cuentaRut, cumpliendo que puede tener solo Ahorro
    });

    await escribir(clientes);
    res.json({ mensaje: "Cliente creado exitosamente con Cuenta de Ahorro" });
});

app.listen(PORT, () => {
    console.log(`✅ BancoEstado Activo: http://localhost:${PORT}`);
});

