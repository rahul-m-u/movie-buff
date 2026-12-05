import axios from "axios";


// Axios Interceptor Instance
const AxiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL
});

AxiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');

        // If token is present, add it to request's Authorization Header
        if (token) {
            if (config.headers) config.headers.token = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        // Handle request errors here
        return Promise.reject(error);
    }
);

// Axios Interceptor: Response Method
AxiosInstance.interceptors.response.use(
    (response) => {
        // Can be modified response
        console.log("Reached here 2")
        return response;
    },
    (error) => {
        // Handle response errors here
        console.log("Reached here 3")
        console.log("error : ", error.message)
        console.log("error : ", error.name)
        console.log("error : ", error.response)
        console.log("error : ", error.status)
        console.log("keys : ", Object.keys(error))

        return error.response;
    }
);

export default AxiosInstance;
