import React from 'react'
import Banner from '../components/home/Banner'
import Hero from '../components/home/Hero'
import Features from './Features'
import Testimonial from '../components/home/Testimonial'
import CallToAction from '../components/home/CallToAction'
import Footer from '../components/home/Footer'

const Home = () => {
  return (
    <div>
      {/* <h1>Home Page..</h1> */}

      <Banner/>
      <Hero/>
       <Features/>
       <Testimonial/>
       <CallToAction/> 
       <Footer/>
    </div>
  )
}

export default Home
