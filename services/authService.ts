import { User } from "../types";

const USERS_STORAGE_KEY = 'informator_users_db';
const CURRENT_USER_KEY = 'informator_current_user';
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyfAazdU917tOgsxsMfIpQ8rHPKKn-v24XhuqncKHcXY5kGmVEQlLje1-Ozr_imqy_viw/exec";

// HARDCODED ADMIN CREDENTIALS
const ADMIN_USER: User & { password: string } = {
    email: 'anuar.asem@gmail.com',
    name: 'Администратор',
    login: 'anuar.asem@gmail.com',
    role: 'admin',
    password: 'F3e732ac!'
};

export const generatePassword = (length = 8) => {
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%";
    let retVal = "";
    for (let i = 0, n = charset.length; i < length; ++i) {
        retVal += charset.charAt(Math.floor(Math.random() * n));
    }
    return retVal;
};

export const registerUser = async (name: string, email: string) => {
    // 1. Generate Credentials
    const login = email;
    const password = generatePassword();
    
    const newUser = {
        name,
        email,
        login,
        password,
        role: 'user' as const,
        createdAt: Date.now()
    };

    // 2. Check & Save to Local Storage (Client-side DB for immediate login)
    const existingUsers = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
    
    if (existingUsers.find((u: any) => u.email === email)) {
        throw new Error("Пользователь с таким Email уже зарегистрирован");
    }

    existingUsers.push(newUser);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(existingUsers));

    // 3. Save to Google Sheets (Admin DB) via Apps Script
    // We use FormData and no-cors mode to bypass CORS restriction on Google scripts
    try {
        const formData = new FormData();
        formData.append('name', name);
        formData.append('email', email);
        formData.append('login', login);
        formData.append('password', password);
        // Adding 'message' field as fallback if script expects generic contact form structure
        formData.append('message', `REGISTRATION DATA:\nName: ${name}\nLogin: ${login}\nPassword: ${password}`);

        await fetch(SCRIPT_URL, {
            method: 'POST',
            body: formData,
            mode: 'no-cors' 
        });
        
        console.log("Data sent to Google Cloud");
    } catch (e) {
        console.error("Failed to sync with Google Sheets (User still saved locally)", e);
    }

    // Return credentials to display to the user
    return { login, password };
};

export const loginUser = async (login: string, pass: string): Promise<User> => {
    // 1. Check Admin
    if (login === ADMIN_USER.login && pass === ADMIN_USER.password) {
        const { password, ...safeAdmin } = ADMIN_USER;
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeAdmin));
        return safeAdmin as User;
    }

    // 2. Check Local DB
    const existingUsers = JSON.parse(localStorage.getItem(USERS_STORAGE_KEY) || '[]');
    const foundUser = existingUsers.find((u: any) => u.login === login && u.password === pass);

    if (foundUser) {
        const { password, ...safeUser } = foundUser;
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
        return safeUser as User;
    }

    throw new Error("Неверный логин или пароль");
};

export const logoutUser = () => {
    localStorage.removeItem(CURRENT_USER_KEY);
};

export const getCurrentUser = (): User | null => {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    if (!stored) return null;
    return JSON.parse(stored) as User;
};