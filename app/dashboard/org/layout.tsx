import Navbar from '@/components/layout/Navbar';
import React from 'react'

export default function layout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className='h-screen flex flex-col'>
            {/* Header */}
            <Navbar />
            
            {children}
        </div>
    )
}
