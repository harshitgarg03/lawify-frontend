import { useQuery } from '@tanstack/react-query'
import { getYearlyStatistics } from '../api/calendar'

export const useYearlyStatistics = (year: string) => {
  const query = useQuery({
    queryKey: ['yearly-statistics', year],
    queryFn: () => getYearlyStatistics(year),
    enabled: !!year && year.length === 4,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  })

  return {
    data: query.data?.success ? query.data.data : null,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    error: query.error || (query.data?.success === false ? new Error(query.data.message) : null),
    isError: query.isError || query.data?.success === false,
    refetch: query.refetch
  }
}
