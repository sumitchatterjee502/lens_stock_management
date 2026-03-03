"use client";
import Mailbox_Icon from '@/components/shared/icons/Mailbox_Icon'
import Password_Icon from '@/components/shared/icons/Password_Icon'
import Eye_Icon from '@/components/shared/icons/Eye_Icon'
import LoginForm from './LoginForm'

export  const RightSide: React.FC = () => {
    const socialLogin = (provider: string) => {
        console.log(provider);
    }
  return (
    <div className="flex-1 p-10 md:p-[60px_50px] flex flex-col justify-center">
            <div className="mb-10">
                <h2 className="text-[28px] text-gray-800 mb-[10px] font-bold">Welcome Back</h2>
                <p className="text-gray-600 text-sm">Please enter your credentials to access your account</p>
            </div>

            <div id="errorMessage" className="bg-red-100 text-red-700 p-3 rounded-lg mb-5 text-sm hidden items-center gap-[10px]">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                <span id="errorText">Invalid credentials. Please try again.</span>
            </div>

            <LoginForm />
        </div>
  )
}

export default RightSide;