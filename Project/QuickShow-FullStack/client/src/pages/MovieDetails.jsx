import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import BlurCircle from '../components/BlurCircle'
import { Heart, PlayCircleIcon, StarIcon, X } from 'lucide-react'
import ReactPlayer from 'react-player'
import timeFormat from '../lib/timeFormat'
import DateSelect from '../components/DateSelect'
import MovieCard from '../components/MovieCard'
import Loading from '../components/Loading'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const MovieDetails = () => {

  const navigate = useNavigate()
  const {id} = useParams()
  const [show, setShow] = useState(null)
  const [userRating, setUserRating] = useState(0)
  const [userComment, setUserComment] = useState('')
  const [isTrailerOpen, setIsTrailerOpen] = useState(false)
  const [reviews, setReviews] = useState([])

  const {shows, axios, getToken, user, fetchFavoriteMovies, favoriteMovies, image_base_url} = useAppContext()

  const getShow = async ()=>{
    try {
      const { data } = await axios.get(`/api/show/${id}`)
      if(data.success){
        setShow(data)
      }
    } catch (error) {
      console.log(error)
    }
  }

  const fetchReviews = async () => {
    try {
      const { data } = await axios.get(`/api/review/${id}`)
      if(data.success) {
        setReviews(data.reviews)
      }
    } catch (error) {
      console.log(error)
    }
  }

  const handleSubmitReview = async () => {
    if(!user) return toast.error("Please login to review")
    if(userRating === 0) return toast.error("Please select a rating")
    
    try {
      const token = await getToken()
      const { data } = await axios.post('/api/review/add', 
        { movieId: id, rating: userRating, comment: userComment, userName: user.fullName || user.firstName },
        { headers: { Authorization: `Bearer ${token}` }}
      )
      
      if(data.success) {
        toast.success("Review added successfully")
        setUserRating(0)
        setUserComment('')
        fetchReviews()
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add review")
    }
  }

  const handleFavorite = async ()=>{
    try {
      if(!user) return toast.error("Please login to proceed");

      const { data } = await axios.post('/api/user/update-favorite', {movieId: id}, {headers: { Authorization: `Bearer ${await getToken()}` }})

      if(data.success){
        await fetchFavoriteMovies()
        toast.success(data.message)
      }
    } catch (error) {
      console.log(error)
    }
  }
  
  useEffect(()=>{
    getShow()
  },[id])

  if (!show) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading />
      </div>
    )
  }

  return (
    <div className='px-6 md:px-16 lg:px-40 pt-30 md:pt-50'>
      <div className='flex flex-col md:flex-row gap-8 max-w-6xl mx-auto'>

        <img src={image_base_url + show.movie.poster_path} alt="" className='max-md:mx-auto rounded-xl h-104 max-w-70 object-cover'/>

        <div className='relative flex flex-col gap-3'>
          <BlurCircle top="-100px" left="-100px"/>
          <p className='text-primary'>ENGLISH</p>
          <h1 className='text-4xl font-semibold max-w-96 text-balance'>{show.movie.title}</h1>
          <div className='flex items-center gap-2 text-gray-300'>
            <StarIcon className="w-5 h-5 text-primary fill-primary"/>
            {show.movie.vote_average.toFixed(1)} User Rating
          </div>

          <p className='text-gray-400 mt-2 text-sm leading-tight max-w-xl'>{show.movie.overview}</p>

          <p>
            {timeFormat(show.movie.runtime)} • {show.movie.genres.map(genre => genre.name).join(", ")} • {show.movie.release_date.split("-")[0]}
          </p>

          <div className='flex items-center flex-wrap gap-4 mt-4'>
            <button onClick={() => setIsTrailerOpen(true)} className='flex items-center gap-2 px-7 py-3 text-sm bg-gray-800 hover:bg-gray-900 transition rounded-md font-medium cursor-pointer active:scale-95'>
              <PlayCircleIcon className="w-5 h-5"/>
              Watch Trailer
              </button>
            <a href="#dateSelect" className='px-10 py-3 text-sm bg-primary hover:bg-primary-dull transition rounded-md font-medium cursor-pointer active:scale-95'>Buy Tickets</a>
            <button onClick={handleFavorite} className='bg-gray-700 p-2.5 rounded-full transition cursor-pointer active:scale-95'>
              <Heart className={`w-5 h-5 ${favoriteMovies.find(movie => movie._id === id) ? 'fill-primary text-primary' : ""} `}/>
            </button>
          </div>
        </div>
      </div>

      <p className='text-lg font-medium mt-20'>Your Favorite Cast</p>
      <div className='overflow-x-auto no-scrollbar mt-8 pb-4'>
        <div className='flex items-center gap-4 w-max px-4'>
          {show.movie.casts.slice(0,12).map((cast,index)=> (
            <div key={index} className='flex flex-col items-center text-center'>
              <img src={image_base_url + cast.profile_path} alt="" className='rounded-full h-20 md:h-20 aspect-square object-cover'/>
              <p className='font-medium text-xs mt-3'>{cast.name}</p>
            </div>
          ))}
        </div>
      </div>

      <DateSelect dateTime={show.dateTime} id={id}/>

      {/* Reviews Section */}
      <div className="max-w-6xl mx-auto mt-20">
        <h2 className="text-2xl font-semibold mb-6">Reviews & Ratings</h2>
        
        {/* Add Review */}
        <div className="bg-gray-800 p-6 rounded-lg mb-8">
            <h3 className="text-lg font-medium mb-4">Leave a Review</h3>
            <div className="flex gap-2 mb-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                    <StarIcon 
                        key={star}
                        className={`w-6 h-6 cursor-pointer ${star <= userRating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-400'}`}
                        onClick={() => setUserRating(star)}
                    />
                ))}
                <span className="ml-2 text-gray-400">{userRating > 0 ? `${userRating}/10` : 'Select rating'}</span>
            </div>
            <textarea 
                className="w-full bg-gray-700 text-white rounded p-3 min-h-[100px] mb-4"
                placeholder="Share your thoughts..."
                value={userComment}
                onChange={(e) => setUserComment(e.target.value)}
            />
            <button 
                onClick={handleSubmitReview}
                className="px-6 py-2 bg-primary hover:bg-primary-dull rounded font-medium transition"
            >
                Submit Review
            </button>
        </div>

        {/* Reviews List */}
        <div className="space-y-4">
            {reviews.length > 0 ? (
                reviews.map((review) => (
                    <div key={review._id} className="bg-gray-800 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center font-bold">
                                    {review.userName.charAt(0).toUpperCase()}
                                </div>
                                <span className="font-medium">{review.userName}</span>
                            </div>
                            <div className="flex items-center gap-1 text-yellow-500">
                                <StarIcon className="w-4 h-4 fill-current" />
                                <span>{review.rating}/10</span>
                            </div>
                        </div>
                        <p className="text-gray-300">{review.comment}</p>
                        <p className="text-xs text-gray-500 mt-2">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                ))
            ) : (
                <p className="text-gray-400">No reviews yet. Be the first to review!</p>
            )}
        </div>
      </div>

      <p className='text-lg font-medium mt-20 mb-8'>You May Also Like</p>
      <div className='flex flex-wrap max-sm:justify-center gap-8'>
          {shows.slice(0,4).map((movie, index)=> (
            <MovieCard key={index} movie={movie}/>
          ))}
      </div>
      <div className='flex justify-center mt-20'>
          <button onClick={()=> {navigate('/movies'); scrollTo(0,0)}} className='px-10 py-3 text-sm bg-primary hover:bg-primary-dull transition rounded-md font-medium cursor-pointer'>Show more</button>
      </div>

      {/* Trailer Modal */}
      {isTrailerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="relative w-full max-w-4xl bg-black rounded-lg overflow-hidden aspect-video">
            <button 
              onClick={() => setIsTrailerOpen(false)}
              className="absolute top-4 right-4 z-10 p-2 bg-gray-800/50 rounded-full hover:bg-gray-700 transition"
            >
              <X className="w-6 h-6 text-white" />
            </button>
            <ReactPlayer 
              url={`https://www.youtube.com/watch?v=${show.movie.trailer_key}`} 
              width="100%" 
              height="100%" 
              controls 
              playing
            />
          </div>
        </div>
      )}

    </div>
  )
}

export default MovieDetails
