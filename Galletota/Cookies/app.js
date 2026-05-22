const express = require('express');
const session = require('express-session');
const path = require('path');
const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    secret: 'clave_secreta',
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        secure: false, 
        sameSite: 'lax',
        maxAge: 60000
    }
}));

const usuarioMock = {
    username: 'usuario',
    password: '123'
};

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    if (username === usuarioMock.username && password === usuarioMock.password) {
        req.session.user = { username };
        console.log('Usuario autenticado:', req.session.user);
        res.redirect('/privado');
    } else {
        console.log('Intento de autenticación fallido');
        res.status(401).send(
            `<h1>Login Fallido</h1>
            <p>Credenciales incorrectas 
            <a href="/">Intentar de nuevo</a></p>`
        )
    };
}   
);

const requireAuth = (req, res, next) => {
    if (req.session.userId) {
        next(); 
    } else {
        console.log('[LOG] Intento de acceso a ruta protegida sin sesión válida.');
        res.status(403).send(`
            <h2>Error 403: Prohibido</h2>
            <p>Debes iniciar sesión para ver esta página.</p>
            <a href="/">Ir al login</a>
        `);
    }
};

app.get('/privado', requireAuth, (req, res) => {
    res.send(`
        <h1>Bienvenido a la zona segura, ${req.session.userId}!</h1>
        <p>Esta información es confidencial y requiere autorización.</p>
        <form action="/logout" method="POST">
            <button type="submit">Cerrar Sesión</button>
        </form>
    `);
});

app.post('/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).send('Error al cerrar sesión');
        }
        res.clearCookie('connect.sid'); // Limpiamos la cookie
        console.log('[LOG] Cierre de Sesión exitoso.');
        res.redirect('/');
    });
});

app.listen(PORT, () => {
    console.log(`Servidor de la Actividad 2.3 ejecutándose en http://localhost:${PORT}`);
});