import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { assets, facilityIcons, roomsDummyData } from '../assets/assets';
import StarRating from '../assets/StarRating';

function RoomDetails() {
    const { id } = useParams();
    const [room, setRoom] = useState(null)
    const [mainImage, setmainImage] = useState(null)

    useEffect(() => {
        const room = roomsDummyData.find(room => room._id === id)
        room && setRoom(room)
        room && setmainImage(room.images[0])
    }, [])

    return room && (
        <div className='py-28 md:py-35  px-4 md:px-16 lg:px-24 xl:px-32 '>
            <div>
                {/* Room Detail */}
                <div className='flex flex-col md:flex-row items-start md:items-center gap2'>
                    <h1 className='text-3xl md:text-4xl font-Rubik' >{room.hotel.name} <span className='font-Rubik text-sm'>({room.roomType})</span></h1>
                    <p className='text-xs font-Rubik py-1.5 px-3 text-white bg-orange-500 rounded-full'> 20% OFF</p>
                </div>

                {/* Room Rating */}
                <div>
                    <StarRating />
                    <p className='ml-2'>200+ reviews</p>
                </div>

                {/* Room Address */}
                <div className='flex items-center gap-1 text-gray-500 mt-2'>
                    <img src={assets.locationIcon} alt="" />
                    <span>{room.hotel.adress}</span>
                </div>

                {/* Roomm image */}
                <div className='flex flex-col lg:flex-row mt-6 gap-6'>
                    <div className='lg:w-1/2 w-full'>
                        <img src={mainImage} alt="" className='w-full rounded-xl  shadow-lg object-cover' />
                    </div>

                    <div className='grid grid-cols-2 gap-4 lg:w-1/2 w-full'>
                        {room?.images.length > 1 && room.images.map((image, index) => (
                            <img onClick={() => setmainImage(image)}
                                key={index} src={image} alt="Room Image"
                                className={`w - full rounded-xl shadow-md object-cover cursor-pointer ${mainImage === image && 'outline-3 outline-orange-500'}`} />
                        ))}
                    </div>

                </div>
                {/* Room Highlights */}
                <div className='flex flex-col md:flex-row md:justify-between mt-10'>
                    <div className='flex flex-col'>
                        <h1 className='text-3xl md:text-4xl font-playfair'>Experience Luxury Like Never Before</h1>
                        <div className='flex flex-wrap items-center mt-3 mb-6 gap-4'>
                            {room.amenities.map((item, index) => (
                                <div key={index} className='flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100'>
                                    <img src={facilityIcons[item]} alt={item} className='w-5 h-5' />
                                    <p className='text-xs'>{item}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <p className='text-2xl font-medium'>${room.pricePerNight}/night</p>
                </div>

                {/* check in form  */}

                <form className='flex flex-col md:flex-row items-start md:items-center justify-between bg-white shadow-[0px_0px_20px_rgba(0,0,0,0.15)] p-6 rounded-xl mx-auto mt-16 max-w-6xl'>

                    <div className='flex flex-col flex-wrap md:flex-row items-start md:items-center gap-4 md:gap-10 text-gray-500'>

                        <div className='flex flex-col'>
                            <label htmlFor="checkInDate" className='font-medium'>Check-In</label>
                            <input type="date" id='checkInDate' placeholder='CheckIn' className='w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none' required />
                        </div>

                        <div className='flex flex-col'>
                            <label htmlFor="CheckOutDate" className='font-medium'>Check-Out</label>
                            <input type="date" id='checkInDate' placeholder='CheckOutDate' className='w-full rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none' required />
                        </div>

                        <div className='flex flex-col'>
                            <label htmlFor="guests" className='font-medium'>Guests</label>
                            <input type="date" id='guests' placeholder='0' className='max-w-20 rounded border border-gray-300 px-3 py-2 mt-1.5 outline-none' required />
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 max-md:w-full max-md:mt-6 md:px-25 py-3 md:py-4 text-base cursor-pointer"
                    >
                        Book Now
                    </button>
                </form>
            </div>


        </div>
    )


}

export default RoomDetails
