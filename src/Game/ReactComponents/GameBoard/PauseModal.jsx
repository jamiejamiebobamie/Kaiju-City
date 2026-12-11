import React, { useEffect } from "react";
import styled from "styled-components";
import { useSnapshot } from "valtio";
import { BlinkFadeEffect } from 'Components/AvatarSelection';
import { getIsTouchLayout } from "Utils/device";
import { reportStore } from "Game/ReportIssue/reportClient";
import { ReportIssueButton, ReportIssueForm } from "Game/ReportIssue/ReportIssue";

const Wrapper = styled.div`
  position: absolute;
  top: ${props => props.$isForm ? "50%" : "45%"};
  transform: ${props => props.$isForm ? "translateY(-50%)" : "none"};
  display: flex;
  z-index: 1111111111;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  width: 100%;
  text-align: center;
  align-self: center;
  color: #5eff5e;
  font-size: 30px;
  font-alignment: center;
  text-stroke: 0.5px #5eff5e;
  -webkit-text-stroke: 0.5px #5eff5e;
`;
const ReportLook = styled.button`
  cursor: pointer;
  font-family: gameboy, monospace;
  font-size: 14px;
  -webkit-text-stroke: 0;
  color: #5eff5e;
  background: rgba(0, 12, 0, 0.7);
  border: 1px solid #5eff5e;
  border-radius: 4px;
  padding: 6px 14px;
  &:hover { background: #5eff5e; color: #021002; }
`;

// Paused, over the board and the radio call. On desktop (Jamie, 2026-12-03) a Report Issue button under it, when a
// report is open today; the form takes the word's place. (touch has its own, in the menu)
export const PauseModal = () => {
  const { isFormOpen } = useSnapshot(reportStore);
  const isDesktop = !getIsTouchLayout();
  useEffect(() => () => { reportStore.isFormOpen = false; }, []); // (unpaused: the form goes with it)
  return <Wrapper $isForm={isDesktop && isFormOpen}>
    {isDesktop && isFormOpen ? <ReportIssueForm /> : (
      <>
        <BlinkFadeEffect>
          Paused
        </BlinkFadeEffect>
        {isDesktop && <ReportIssueButton as={ReportLook} />}
      </>
    )}
  </Wrapper>;
};
