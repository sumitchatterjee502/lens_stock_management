"use client";
import React from 'react'
import LeftSide from './components/LeftSide';
import RightSide from './components/RightSide';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-gradient-to-br from-[#667eea] to-[#764ba2] relative overflow-hidden">
        <div className="absolute w-full h-full overflow-hidden z-0">
          <div className="absolute w-[300px] h-[300px] bg-white rounded-full opacity-10 -top-[100px] -left-[100px] animate-float"></div>
          <div className="absolute w-[200px] h-[200px] bg-white rounded-full opacity-10 -bottom-[50px] -right-[50px] animate-float" style={{animationDelay: '5s'}}></div>
          <div className="absolute w-[150px] h-[150px] bg-white rounded-full opacity-10 top-1/2 right-[10%] animate-float" style={{animationDelay: '10s'}}></div>
      </div>
      <div className="bg-white rounded-[20px] shadow-[0_20px_60px_rgba(0,0,0,0.3)] overflow-hidden max-w-[1000px] w-full flex relative z-10 animate-slide-up flex-col md:flex-row">

          <LeftSide />
          <RightSide />
      </div>
    </div>
  );
}