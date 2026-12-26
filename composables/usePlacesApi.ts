import type { PlacesResponse, CheckinRequest, CheckinResponse, DeleteResponse } from '~/types/places'

// These go through our own server routes, which check the places password and
// add the API key. The key must not be available in the browser.
export const usePlacesApi = () => {
  const fetchPlaces = () => useFetch<PlacesResponse>('/api/places')

  const checkin = (request: CheckinRequest) =>
    $fetch<CheckinResponse>('/api/places/checkin', { method: 'POST', body: request })

  const deletePlace = (venueId: string) =>
    $fetch<DeleteResponse>(`/api/places/${encodeURIComponent(venueId)}`, { method: 'DELETE' })

  return {
    fetchPlaces,
    checkin,
    deletePlace,
  }
}
