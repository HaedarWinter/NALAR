"use client"

interface MealItem {
  food: string
  kcal: number
  quantity: number
}

interface Meal {
  id: string
  slot: string
  eatenAt: string
  items: MealItem[]
}

interface MealListProps {
  meals: Meal[]
}

export function MealList({ meals }: MealListProps) {
  if (meals.length === 0) {
    return <p className="py-4 text-center text-muted text-sm">Belum ada catatan. Catat makan pertama.</p>
  }

  const totalKcal = meals.reduce((sum, meal) => {
    return sum + meal.items.reduce((itemSum, item) => itemSum + item.kcal * item.quantity, 0)
  }, 0)

  const slotLabels: Record<string, string> = {
    breakfast: "Sarapan",
    lunch: "Makan siang",
    dinner: "Makan malam",
    snack: "Camilan",
  }

  return (
    <div className="space-y-4">
      <p className="text-muted text-sm">Total hari ini: <span className="font-bold text-ink">{totalKcal.toLocaleString("id-ID")} kkal</span></p>
      {meals.map((meal) => (
        <div key={meal.id} className="rounded-base border-2 border-ink bg-paper p-4">
          <div className="flex items-center justify-between">
            <p className="font-bold">{slotLabels[meal.slot] || meal.slot}</p>
            <p className="text-muted text-sm">
              {new Intl.DateTimeFormat("id-ID", { hour: "numeric", minute: "2-digit" }).format(new Date(meal.eatenAt))}
            </p>
          </div>
          <ul className="mt-2 space-y-1">
            {meal.items.map((item, idx) => (
              <li key={idx} className="flex justify-between">
                <span>{item.food}</span>
                <span className="tabular-nums">{item.kcal.toLocaleString("id-ID")} kkal</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
