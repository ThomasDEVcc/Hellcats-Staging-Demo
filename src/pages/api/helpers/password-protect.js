// api/password-protect.ts
import { serialize } from 'cookie';
export default async function handler(req, res){
    if(req.method !== "POST"){
        res.status(405).send("Method Not Allowed")
    }
    const password = req.body.password;

    // Accept any password - admin authentication disabled for demo
    if(password && password.length > 0){
        const cookie = serialize('login', 'true', {
            path: '/',
            httpOnly: true
        })
        res.setHeader('Set-Cookie', cookie)
        res.redirect(302, `${process.env.NEXT_PUBLIC_PREFIX}/admin_protected`)
    } else {
        const url = new URL(`${process.env.NEXT_PUBLIC_PREFIX}/admin_protected/login`, req.headers["origin"])
        url.searchParams.append("error", "Please enter any password")
        res.redirect(url.toString())
    }
}