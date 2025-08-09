require('dotenv').config();
const express = require('express');
const oracledb = require('oracledb');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
const port = 3000;

// Middleware setup
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Database connection pool setup
async function setupDatabase() {
    try {
        await oracledb.createPool({
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            connectionString: process.env.DB_CONNECTION_STRING,
            poolMin: 4,
            poolMax: 10,
            poolIncrement: 1
        });
        console.log('Connection pool started');
    } catch (err) {
        console.error('Error starting connection pool:', err);
        throw err; // Rethrow the error to prevent the app from starting
    }
}

// GET ALL TO-DO ITEMS
app.get('/items', async (req, res) => {
    let connection;
    try {
        connection = await oracledb.getConnection();
        const result = await connection.execute(
            `SELECT * FROM nodetab`, [], { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching items:', err);
        res.status(500).json({ message: 'Error fetching data.' });
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error('Error closing connection during fetch:', err);
            }
        }
    }
});

// CREATE NEW TO-DO ITEM
app.post('/insert', async (req, res) => {
    let connection;
    try {
        connection = await oracledb.getConnection();
        const { description, status } = req.body;
        if (!description || !status) {
            return res.status(400).json({ message: 'Description and status are required.' });
        }
        const sql = `INSERT INTO nodetab (description, status) VALUES (:1, :2)`;
        await connection.execute(sql, [description, status], { autoCommit: true });
        res.status(201).json({ message: 'Insert successful.' });
    } catch (err) {
        console.error('Error inserting item:', err);
        res.status(500).json({ message: 'Error inserting data.' });
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error('Error closing connection during insert:', err);
            }
        }
    }
});

// DELETE TO-DO ITEM
app.delete('/item/:id', async (req, res) => {
    let connection;
    try {
        connection = await oracledb.getConnection();
        const { id } = req.params;
        const result = await connection.execute(
            `DELETE FROM nodetab WHERE id = :1`, [id], { autoCommit: true }
        );
        if (result.rowsAffected === 0) {
            return res.status(404).json({ message: `Item with ID ${id} not found.` });
        }
        res.json({ message: 'Delete successful.' });
    } catch (err) {
        console.error(`Error deleting item with ID ${req.params.id}:`, err);
        res.status(500).json({ message: 'Error deleting data.' });
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error('Error closing connection during delete:', err);
            }
        }
    }
});

// EDIT TO-DO ITEM
app.put('/update/:id', async (req, res) => {
    let connection;
    try {
        connection = await oracledb.getConnection();
        const { id } = req.params;
        const { description, status } = req.body;

        if (!description || !status) {
            return res.status(400).json({ message: 'Description and status are required.' });
        }

        const result = await connection.execute(
            `UPDATE nodetab SET description = :description, status = :status WHERE id = :id`,
            { description, status, id },
            { autoCommit: true }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({ message: `Item with ID ${id} not found or no new data to update.` });
        }

        res.json({ message: 'Update successful.' });
    } catch (err) {
        console.error(`Error updating item with ID ${req.params.id}:`, err);
        res.status(500).json({ message: 'Error updating data.' });
    } finally {
        if (connection) {
            try {
                await connection.close();
            } catch (err) {
                console.error('Error closing connection during update:', err);
            }
        }
    }
});

// Graceful shutdown
async function closePoolAndExit() {
    console.log('\nClosing connection pool...');
    try {
        await oracledb.getPool().close(10);
        console.log('Pool closed');
        process.exit(0);
    } catch (err) {
        console.error('Error closing pool:', err);
        process.exit(1);
    }
}

process.on('SIGTERM', closePoolAndExit).on('SIGINT', closePoolAndExit);

// Start the server after setting up the database
async function startServer() {
    try {
        await setupDatabase();
        app.listen(port, () => {
            console.log(`Server listening at http://localhost:${port}`);
        });
    } catch (err) {
        console.error('Failed to start the application:', err);
        process.exit(1);
    }
}

startServer();