import React from 'react'
import { roomsDummyData } from '../assets/assets'
import HotelCard from './HotelCard'
import Title from './Title'
import { useNavigate } from 'react-router-dom'



function FeaturedDestination() {
    
const navigate = useNavigate();
  return (
    <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 bg-slate-50 py-20'>

        <Title title='Featured Destination' subTitle='Discover luxerious Hotels  and Shortlets Near You,Your Home Far Away from Home. Your Next Best Unforgetable Experince '/> 
        <div className='flex flex-wrap items-center justify-center gap-6 mt-20'>
            {roomsDummyData.slice(0.9).map((room,index)=>(
                <HotelCard key={room._id} room={room} index={index}/>
            ))}
        </div>
      

        <button onClick={()=>{navigate('/rooms');scrollTo(0,0)}}
         className='my-16 px-4 py-2 text-sm font-medium border border-gray-500 rounded bg-white hover:bg-gray-50 transition-all cursor-pointer'>
            View All  Listings 
        </button>
    </div>
  )
}

export default FeaturedDestination





// other responsiveness

// import { Swiper, SwiperSlide } from 'swiper/react';
// import 'swiper/css';
// import 'swiper/css/pagination';
// import { Pagination } from 'swiper/modules';
// import Title from './Title';
// import HotelCard from './HotelCard';
// import { Link, useNavigate } from "react-router-dom";
// import { roomsDummyData } from '../assets/assets';

// const FeaturedDestinations = () => {

//         const navigate = useNavigate();
//   return (
//     <div className='flex flex-col items-center px-6 md:px-16 lg:px-24 bg-slate-50 py-20'>
//       <Title
//         title='Featured Destination'
//         subTitle='Discover luxurious Hotels and Shortlets Near You, Your Home Far Away from Home. Your Next Best Unforgettable Experience'
//       />

//       {/* Desktop Grid */}
//       <div className='hidden md:flex flex-wrap items-center justify-center gap-6 mt-20'>
//         {roomsDummyData.map((room, index) => (
//           <HotelCard key={room._id} room={room} index={index} />
//         ))}
//       </div>

//       {/* Mobile Swiper */}
//       <div className='md:hidden mt-10 w-full '>
//         <Swiper 
//           modules={[Pagination]}
//           spaceBetween={64}
//           slidesPerView={1.2} // show part of next slide
//           pagination={{ clickable: true }}
//         >
//           {roomsDummyData.map((room, index) => (
//             <SwiperSlide key={room._id}>
//               <HotelCard room={room} index={index} />
//             </SwiperSlide>
//           ))}
//         </Swiper>
//       </div>


//         <button onClick={()=>{navigate('/rooms');scrollTo(0,0)}}
//          className='my-16 px-4 py-2 text-sm font-medium border border-gray-500 rounded bg-white hover:bg-gray-50 transition-all cursor-pointer'>
//             View All  Listings 
//         </button>
//     </div>
//   );
// };

// export default FeaturedDestinations;