const express = require('express');
const mysql = require('mysql2');

const app = express();
const port = 3000;

app.use(express.json());


// ======================================
// CONEXIÓN MYSQL
// ======================================

const connection = mysql.createConnection({

    host: 'contenedorBD',
    user: 'root',
    password: 'password',
    database: 'base_empleados'

});


connection.connect((err) => {

    if(err){
        console.log(err);
        return;
    }

    console.log('Conectado a MySQL');

});


// ======================================
// INTERFAZ WEB
// ======================================

app.get('/', (req, res) => {

res.send(`

<!DOCTYPE html>
<html lang="es">

<head>

<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>CRUD EMPLEADOS</title>

<style>

body{
    font-family: Arial;
    background: #f4f4f4;
    padding: 20px;
}

.contenedor{
    width: 80%;
    margin: auto;
    background: white;
    padding: 20px;
    border-radius: 10px;
    box-shadow: 0px 0px 10px gray;
}

h1{
    text-align: center;
}

input{
    padding: 10px;
    margin: 5px;
    width: 25%;
}

button{
    padding: 10px;
    border: none;
    border-radius: 5px;
    color: white;
    cursor: pointer;
}

.agregar{
    background: blue;
}

.editar{
    background: green;
}

.eliminar{
    background: red;
}

table{
    width: 100%;
    margin-top: 20px;
    border-collapse: collapse;
}

table, th, td{
    border: 1px solid gray;
}

th{
    background: #007bff;
    color: white;
}

th, td{
    padding: 10px;
    text-align: center;
}

</style>

</head>

<body>

<div class="contenedor">

<h1>CRUD DE EMPLEADOS</h1>

<input type="text" id="nombre" placeholder="Nombre">
<input type="text" id="cargo" placeholder="Cargo">
<input type="number" id="sueldo" placeholder="Sueldo">

<button class="agregar" onclick="agregarEmpleado()">
Agregar
</button>

<table>

<thead>

<tr>
<th>ID</th>
<th>Nombre</th>
<th>Cargo</th>
<th>Sueldo</th>
<th>Acciones</th>
</tr>

</thead>

<tbody id="tabla">

</tbody>

</table>

</div>


<script>

// ======================================
// CARGAR EMPLEADOS
// ======================================

async function cargarEmpleados(){

    const respuesta = await fetch('/empleados');
    const datos = await respuesta.json();

    const tabla = document.getElementById('tabla');

    tabla.innerHTML = '';

    datos.forEach(emp => {

        tabla.innerHTML += \`

        <tr>

        <td>\${emp.id}</td>
        <td>\${emp.nombre}</td>
        <td>\${emp.cargo}</td>
        <td>\${emp.sueldo}</td>

        <td>

        <button class="editar"
        onclick="editarEmpleado(
        \${emp.id},
        '\${emp.nombre}',
        '\${emp.cargo}',
        \${emp.sueldo}
        )">
        Editar
        </button>

        <button class="eliminar"
        onclick="eliminarEmpleado(\${emp.id})">
        Eliminar
        </button>

        </td>

        </tr>

        \`;

    });

}



// ======================================
// AGREGAR EMPLEADO
// ======================================

async function agregarEmpleado(){

    const nombre =
    document.getElementById('nombre').value;

    const cargo =
    document.getElementById('cargo').value;

    const sueldo =
    document.getElementById('sueldo').value;


    await fetch('/empleados', {

        method: 'POST',

        headers:{
            'Content-Type':'application/json'
        },

        body: JSON.stringify({
            nombre,
            cargo,
            sueldo
        })

    });

    cargarEmpleados();

}



// ======================================
// ELIMINAR EMPLEADO
// ======================================

async function eliminarEmpleado(id){

    await fetch('/empleados/' + id, {

        method:'DELETE'

    });

    cargarEmpleados();

}



// ======================================
// EDITAR EMPLEADO
// ======================================

async function editarEmpleado(
id,
nombre,
cargo,
sueldo
){

    const nuevoNombre =
    prompt('Nuevo nombre', nombre);

    const nuevoCargo =
    prompt('Nuevo cargo', cargo);

    const nuevoSueldo =
    prompt('Nuevo sueldo', sueldo);


    await fetch('/empleados/' + id, {

        method:'PUT',

        headers:{
            'Content-Type':'application/json'
        },

        body: JSON.stringify({

            nombre: nuevoNombre,
            cargo: nuevoCargo,
            sueldo: nuevoSueldo

        })

    });

    cargarEmpleados();

}


cargarEmpleados();

</script>

</body>
</html>

`);

});




// ======================================
// MOSTRAR EMPLEADOS
// ======================================

app.get('/empleados', (req, res) => {

    connection.query(
        'SELECT * FROM personal',
        (err, results) => {

        if(err){
            return res.status(500).json(err);
        }

        res.json(results);

    });

});




// ======================================
// AGREGAR EMPLEADO
// ======================================

app.post('/empleados', (req, res) => {

    const {
        nombre,
        cargo,
        sueldo
    } = req.body;


    const sql = `
    INSERT INTO personal
    (nombre, cargo, sueldo)
    VALUES (?, ?, ?)
    `;


    connection.query(
        sql,
        [nombre, cargo, sueldo],
        (err, result) => {

        if(err){
            return res.status(500).json(err);
        }

        res.json(result);

    });

});




// ======================================
// EDITAR EMPLEADO
// ======================================

app.put('/empleados/:id', (req, res) => {

    const id = req.params.id;

    const {
        nombre,
        cargo,
        sueldo
    } = req.body;


    const sql = `
    UPDATE personal
    SET nombre=?, cargo=?, sueldo=?
    WHERE id=?
    `;


    connection.query(
        sql,
        [nombre, cargo, sueldo, id],
        (err, result) => {

        if(err){
            return res.status(500).json(err);
        }

        res.json(result);

    });

});




// ======================================
// ELIMINAR EMPLEADO
// ======================================

app.delete('/empleados/:id', (req, res) => {

    const id = req.params.id;

    connection.query(
        'DELETE FROM personal WHERE id=?',
        [id],
        (err, result) => {

        if(err){
            return res.status(500).json(err);
        }

        res.json(result);

    });

});




// ======================================
// SERVIDOR
// ======================================

app.listen(port, () => {

    console.log(
        'Servidor corriendo en http://localhost:3000'
    );

});