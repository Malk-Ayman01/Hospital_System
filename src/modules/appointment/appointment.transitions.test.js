import test from 'node:test'
import assert from 'node:assert/strict'
import { AppointmentStatus as S } from '../../common/enum/appointment.enum.js'
import { RoleEnum as R } from '../../common/enum/user.enum.js'
import { canTransitionAppointment } from './appointment.transitions.js'

test('reception can start a doctor-called appointment', () => {
    assert.equal(canTransitionAppointment(R.RECEPTIONIST, S.CALLED, S.IN_PROGRESS), true)
})

test('doctors call patients and complete consultations, but cannot start them', () => {
    assert.equal(canTransitionAppointment(R.DOCTOR, S.CONFIRMED, S.CALLED), true)
    assert.equal(canTransitionAppointment(R.DOCTOR, S.CALLED, S.IN_PROGRESS), false)
    assert.equal(canTransitionAppointment(R.DOCTOR, S.IN_PROGRESS, S.COMPLETED), true)
})

test('invalid transitions and unsupported roles are rejected', () => {
    assert.equal(canTransitionAppointment(R.RECEPTIONIST, S.BOOKED, S.COMPLETED), false)
    assert.equal(canTransitionAppointment(R.PATIENT, S.BOOKED, S.CONFIRMED), false)
    assert.equal(canTransitionAppointment(R.ADMIN, S.COMPLETED, S.CALLED), false)
})
