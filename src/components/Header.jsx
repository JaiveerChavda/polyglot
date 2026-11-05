import React from 'react'
import parrot from '../assets/parrot.png';
import headerBackground from "../assets/worldmap.png";

function Header() {
    return (
        <header className="min-h-32 bg-cover bg-center bg-no-repeat px-4 sm:min-h-48" 
            style={{ backgroundImage: `url(${headerBackground})` }}
        >
            <div className='flex h-full flex-col items-center justify-center gap-2 text-center sm:flex-row sm:gap-4'>
                <img src={parrot} className='size-16 sm:size-24' alt="parrot" />
                <div className='space-y-1 sm:space-y-2'>
                    <h1 className='font-display text-3xl font-extrabold text-green-400 sm:text-5xl'>PollyGlot</h1>
                    <p className='font-poppins text-[0.7rem] font-semibold text-white sm:text-sm'>Perfect Translation Every Time</p>
                </div>
            </div>
        </header>
    )
}

export default Header
