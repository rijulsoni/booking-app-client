import { toast } from "sonner"
import { useEffect, useState } from "react"
import { isValid } from "date-fns"
import { useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { stayQuery } from "@/lib/stay"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MapPin, Search, Users } from "lucide-react"
import StayDatePicker from "@/components/StayDatePicker"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"

const SearchBox = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialState = (location.state || {}) as { destination?: string; checkIn?: string | Date; checkOut?: string | Date; guests?: string | number }
  const dateValue = (value?: string | Date | null) => {
    if (!value) return undefined
    const date = value instanceof Date ? value : new Date(value)
    return isValid(date) ? date : undefined
  }

  const routeDestination = initialState.destination ?? searchParams.get("destination") ?? ""
  const routeCheckInValue = initialState.checkIn ?? searchParams.get("check_in")
  const routeCheckOutValue = initialState.checkOut ?? searchParams.get("check_out")
  const routeCheckIn = dateValue(routeCheckInValue)
  const routeCheckOut = dateValue(routeCheckOutValue)
  const routeGuests = String(initialState.guests ?? searchParams.get("guests") ?? "1")

  const [destination, setDestination] = useState(routeDestination)
  const [checkIn, setCheckIn] = useState<Date | undefined>(routeCheckIn)
  const [checkOut, setCheckOut] = useState<Date | undefined>(routeCheckOut)
  const [guests, setGuests] = useState(routeGuests)

  useEffect(() => {
    setDestination(routeDestination)
    setCheckIn(dateValue(routeCheckInValue))
    setCheckOut(dateValue(routeCheckOutValue))
    setGuests(routeGuests)
  }, [location.key, routeDestination, routeCheckInValue, routeCheckOutValue, routeGuests])

  const handleSearch = () => {
    if (!destination.trim()) return toast.error("Where do you want to go? Enter a city.")
    if (!checkIn || !checkOut) return toast.error("Pick your check-in and check-out dates.")
    if (checkOut <= checkIn) return toast.error("Check-out must be after check-in.")

    const params = new URLSearchParams()
    params.set("destination", destination.trim())
    const dates = stayQuery(checkIn, checkOut, guests)
    navigate(`/hotels?${params.toString()}${dates ? `&${dates.slice(1)}` : ""}`, {
      state: {
        destination,
        checkIn,
        checkOut,
        guests,
        autoSearch: true
      }
    })
  }

  return (
    <div className="travel-search">
      <div className="travel-search__fields">
        <div className="travel-search__field travel-search__destination">
          <label><MapPin size={15} /> Destination</label>
          <Input
            placeholder="Where do you want to go?"
            className="travel-search__input"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          />
        </div>

        <StayDatePicker
          variant="search"
          checkIn={checkIn}
          checkOut={checkOut}
          onChange={(from, to) => {
            setCheckIn(from)
            setCheckOut(to)
          }}
        />

        <div className="travel-search__field travel-search__guests">
          <label htmlFor="search-guests"><Users size={15} aria-hidden /> Guests</label>
          <div className="travel-search__guest-row">
            <Select value={guests} onValueChange={setGuests}>
              <SelectTrigger id="search-guests" className="travel-search__select">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Guest</SelectItem>
                <SelectItem value="2">2 Guests</SelectItem>
                <SelectItem value="3">3 Guests</SelectItem>
                <SelectItem value="4">4 Guests</SelectItem>
                <SelectItem value="5">5+ Guests</SelectItem>
              </SelectContent>
            </Select>
            <Button
              className="travel-search__submit"
              onClick={handleSearch}
            >
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SearchBox
