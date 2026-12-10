import './App.css'
import { Routes, Route } from "react-router-dom";
// import Header from './components/header/header'
// import ProductList from './components/product/product_list'
// import Footer from './components/footer/footer'
import Home from './components/home/home'
import AboutComponent from './components/about/about';
import SignupComponent from './components/signup/signup';
import LoginComponent from './components/login/login';


function App() {

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutComponent />} />
        <Route path="/login" element={<LoginComponent />} />
        <Route path="/signup" element={<SignupComponent />} />
      </Routes>
     
      {/* <section className='py-10'>
        <h2 className='text-center font-bold text-4xl'>Man's wear</h2>
        <p className='text-center'>Welcome to our page</p>
      </section>
      <ProductList />
      <Footer /> */}
    </>
  )
}

export default App
