import React from 'react'

function layout({ children }: { children: React.ReactNode }) {
  return (
    <div className='w-screen h-screen'>
        {children}
    </div>
  )
}

export default layout