import Eye_Icon from "@/components/shared/icons/Eye_Icon";
import Mailbox_Icon from "@/components/shared/icons/Mailbox_Icon";
import Password_Icon from "@/components/shared/icons/Password_Icon";
import { signIn, signOut } from "next-auth/react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { loginSchema, LoginFormValues } from "../_schemas/Login.schemas";
import { SubmitHandler, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { getErrorMessage } from "@/utils/ErrorMessage";
import { useState } from "react";

const LoginForm = ()=> {
    const [showPassword, setShowPassword] = useState(false);
    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
        resolver: yupResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });
    const router = useRouter();
    const onSubmit = (data: LoginFormValues)=> {
        console.log(data);
        signIn("credentials", {
            email: data.email,
            password: data.password,
            redirect: false,
        }).then(async (res) => {
            console.log('res', res);
            if (res?.status !== 200 || res?.error) {
                await signOut({ redirect: false });
                toast.error(getErrorMessage(res?.error ?? "Login failed"));
                router.push("/login");
                return;
            }
            toast.success("Login successful");
            router.push("/dashboard");
        });
    }
    return(
        <div>
            <form id="loginForm" onSubmit={handleSubmit(onSubmit as SubmitHandler<LoginFormValues>)}>
                <div className="mb-6">
                    <label htmlFor="email" className="block mb-2 text-gray-700 text-sm font-semibold">Email Address</label>
                    <div className="relative">
                        <div className="absolute left-[15px] top-1/2 -translate-y-1/2 w-5 h-5">
                            <Mailbox_Icon />
                        </div>
                        <input 
                            type="email" 
                            id="email" 
                            placeholder="Enter your email" 
                            required
                            {...register("email")}
                            className="w-full py-[14px] px-[15px] pl-[45px] border-2 border-gray-200 rounded-[10px] text-[15px] bg-gray-50 transition-all duration-300 focus:outline-none focus:border-[#667eea] focus:bg-white focus:shadow-[0_0_0_3px_rgba(102,126,234,0.1)]"
                        />
                        {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
                    </div>
                </div>

                <div className="mb-6">
                    <label htmlFor="password" className="block mb-2 text-gray-700 text-sm font-semibold">Password</label>
                    <div className="relative">
                        <div className="absolute left-[15px] top-1/2 -translate-y-1/2 w-5 h-5">
                            <Password_Icon />
                        </div>
                        <input 
                            type={showPassword ? "text" : "password"} 
                            id="password" 
                            placeholder="Enter your password" 
                            required 
                            {...register("password")}
                            className="w-full py-[14px] px-[15px] pl-[45px] border-2 border-gray-200 rounded-[10px] text-[15px] bg-gray-50 transition-all duration-300 focus:outline-none focus:border-[#667eea] focus:bg-white focus:shadow-[0_0_0_3px_rgba(102,126,234,0.1)]" 
                        />

                        <div 
                            id="togglePassword" 
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-[15px] top-1/2 -translate-y-1/2 cursor-pointer w-5 h-5"
                        >
                            <Eye_Icon />
                        </div>
                    </div>
                    {errors.password && <p className="text-red-500 text-sm">{errors.password.message}</p>}
                </div>

                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center cursor-pointer">
                        {/* <input type="checkbox" id="remember" className="w-[18px] h-[18px] mr-2 cursor-pointer accent-[#667eea]" />
                        <label htmlFor="remember" className="text-sm font-normal cursor-pointer text-gray-700">Remember me</label> */}
                    </div>
                    <a href="#" className="text-[#667eea] no-underline text-sm font-semibold transition-colors duration-300 hover:text-[#764ba2]">Forgot Password?</a>
                </div>

                <button type="submit" className="w-full py-4 bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white border-none rounded-[10px] text-base font-semibold cursor-pointer transition-all duration-300 shadow-[0_4px_15px_rgba(102,126,234,0.3)] relative overflow-hidden shimmer hover:-translate-y-0.5 hover:shadow-[0_6px_20px_rgba(102,126,234,0.4)] active:translate-y-0">
                    Sign In
                </button>
            </form>
        </div>
    )
}

export default LoginForm;