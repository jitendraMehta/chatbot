import React from 'react'
import Product from './product.jsx'

export default function ProductList() {
    const users = [
        {
            "id": 1,
            "name": "Aarav Sharma",
            "email": "aarav.sharma@example.com",
            "role": "Frontend Developer",
            "city": "Delhi",
            "isActive": true
        },
        {
            "id": 2,
            "name": "Priya Patel",
            "email": "priya.patel@example.com",
            "role": "UI/UX Designer",
            "city": "Mumbai",
            "isActive": true
        },
        {
            "id": 3,
            "name": "Rohan Verma",
            "email": "rohan.verma@example.com",
            "role": "Backend Engineer",
            "city": "Bengaluru",
            "isActive": false
        },
        {
            "id": 4,
            "name": "Ananya Iyer",
            "email": "ananya.iyer@example.com",
            "role": "Product Manager",
            "city": "Chennai",
            "isActive": false
        },
        {
            "id": 5,
            "name": "Vikram Singh",
            "email": "vikram.singh@example.com",
            "role": "DevOps Engineer",
            "city": "Hyderabad",
            "isActive": true
        },
        {
            "id": 6,
            "name": "Neha Gupta",
            "email": "neha.gupta@example.com",
            "role": "QA Analyst",
            "city": "Pune",
            "isActive": false
        },
        {
            "id": 7,
            "name": "Kabir Das",
            "email": "kabir.das@example.com",
            "role": "Full Stack Developer",
            "city": "Kolkata",
            "isActive": true
        },
        {
            "id": 8,
            "name": "Meera Nair",
            "email": "meera.nair@example.com",
            "role": "Data Analyst",
            "city": "Kochi",
            "isActive": true
        },
        {
            "id": 9,
            "name": "Arjun Reddy",
            "email": "arjun.reddy@example.com",
            "role": "Mobile Developer",
            "city": "Jaipur",
            "isActive": false
        },
        {
            "id": 10,
            "name": "Kavya Joshi",
            "email": "kavya.joshi@example.com",
            "role": "Tech Lead",
            "city": "Ahmedabad",
            "isActive": true
        }
    ]

    return (
        <div className='max-w-[1320px] mx-auto'>
            <div className='grid grid-cols-4 gap-5'>
                {users.map((item, index) => {
                    return <Product data={item} key={index} />
                })}
            </div>
        </div>
    )
}
