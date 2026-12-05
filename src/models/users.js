import db from './db.js'
import bcrypt from 'bcrypt'

const createUser = async (name, email, passwordHash) => {
    const default_role = 'user';
    const query = `
        INSERT INTO users (name, email, password_hash, role_id) 
        VALUES ($1, $2, $3, (SELECT role_id FROM roles WHERE role_name = $4)) 
        RETURNING user_id
    `;
    const queryParams = [name, email, passwordHash, default_role];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        throw new Error('Failed to create user');
    }

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Created new user with ID:', result.rows[0].user_id);
    }

    return result.rows[0].user_id;
};

//Users and login
const findUserByEmail = async (email) => {
    const query = `
    SELECT u.user_id, u.email, u.password_hash, u.name, r.role_name 
    FROM users u
    JOIN roles r ON u.role_id = r.role_id
    WHERE u.email = $1
`;
    const queryParams = [email];

    const result = await db.query(query, queryParams);

    if (result.rows.length === 0) {
        return null; // User not found
    }

    return result.rows[0];
};
const verifyPassword = async (password, passwordHash) => {
    return bcrypt.compare(password, passwordHash);
};

const authenticateUser = async (email, password) => {
    const user = await findUserByEmail(email);

    if (!user) {
        return null
    }

    const isPasswordValid = await verifyPassword(password, user.password_hash)

    if (!isPasswordValid) {
        return null;
    }

    const { password_hash, ...safeUser } = user;
    return safeUser;

}

//get all users
const getAllUsers = async () => {
    const query = `
        SELECT u.name, u.email, r.role_name 
        FROM users u
        JOIN roles r ON u.role_id = r.role_id;
    `;

    const result = await db.query(query);

    return result.rows;
}

//volunteer 
const addVolunteerToProject = async (userId, projectId) => {
    const query = `
        INSERT INTO volunteer_project (user_id, project_id)
        VALUES ($1, $2)
    `;
    const { rowCount } = await db.query(query, [userId, projectId]);
    return rowCount > 0;
}

const removeVolunteerFromProject = async (userId, projectId) => {
    const query = `
        DELETE FROM volunteer_project
        WHERE user_id = $1 AND project_id = $2;
    `;
    const { rowCount } = await db.query(query, [userId, projectId]);
    return rowCount > 0;
}

const isUserVolunteering = async (userId, projectId) => {
    const query = `
    SELECT 1
    FROM volunteer_project
    WHERE user_id = $1 AND project_id = $2  
    `;
    const { rowCount } = await db.query(query, [userId, projectId]);
    return rowCount > 0;
}

const getUserProjects = async (userId) => {
    const query = `
        SELECT 
        sp.project_id,
        sp.title,
        FROM volunteer_project vp
        JOIN service_projects sp
        ON vp.project_id = sp.project_id
        WHERE vp.user_id = $1
    `;
    const { rowCount } = await db.query(query, [userId]);
    return rowCount > 0;
}




export {
    createUser, authenticateUser,
    getAllUsers, addVolunteerToProject,
    removeVolunteerFromProject, getUserProjects,
    isUserVolunteering
};

