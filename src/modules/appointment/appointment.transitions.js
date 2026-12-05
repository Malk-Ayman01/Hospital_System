import { AppointmentStatus as S } from '../../common/enum/appointment.enum.js'
import { RoleEnum } from '../../common/enum/user.enum.js'

const doctorTransitions = {
    [S.BOOKED]: [S.CONFIRMED, S.CANCELLED, S.NO_SHOW],
    [S.CONFIRMED]: [S.CALLED, S.CANCELLED, S.NO_SHOW],
    [S.IN_PROGRESS]: [S.COMPLETED]
}
const receptionistTransitions = {
    [S.CALLED]: [S.IN_PROGRESS],
    [S.BOOKED]: [S.CANCELLED, S.NO_SHOW],
    [S.CONFIRMED]: [S.CANCELLED, S.NO_SHOW]
}
const adminTransitions = {
    [S.BOOKED]: [S.CONFIRMED, S.CANCELLED, S.NO_SHOW],
    [S.CONFIRMED]: [S.CALLED, S.CANCELLED, S.NO_SHOW],
    [S.CALLED]: [S.IN_PROGRESS, S.CANCELLED, S.NO_SHOW],
    [S.IN_PROGRESS]: [S.COMPLETED, S.CANCELLED, S.NO_SHOW]
}

export const canTransitionAppointment = (role, current, next) => {
    const byStatus = role === RoleEnum.ADMIN ? adminTransitions
        : role === RoleEnum.DOCTOR ? doctorTransitions
        : role === RoleEnum.RECEPTIONIST ? receptionistTransitions : {}
    return (byStatus[current] ?? []).includes(next)
}
