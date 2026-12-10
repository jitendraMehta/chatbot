import React, { useState } from 'react'

function LoginComponent() {
  const [count, setCount] = useState(1)
  return (
    <div>
      LoginComponent {count}
      <button type="button" className=' border  px-4 py-2.5' onClick={()=> setCount(c => c+1)}>add</button>
      <button type="button" className=' border  px-4 py-2.5' onClick={()=> setCount(c => c>0 ? c-1: 0)}>remove</button>
    </div>
  )
}

export default LoginComponent