"""Dietary tag endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from .. import crud, schemas
from ..dependencies import get_db_session

router = APIRouter(prefix="/dietary-tags", tags=["dietary-tags"])


@router.get("/", response_model=list[schemas.DietaryTagRead])
async def list_tags(session: AsyncSession = Depends(get_db_session)):
    return await crud.list_dietary_tags(session)


@router.post(
    "/",
    response_model=schemas.DietaryTagRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_tag(
    payload: schemas.DietaryTagCreate,
    session: AsyncSession = Depends(get_db_session),
):
    return await crud.create_dietary_tag(session, payload)


@router.get("/{tag_id}", response_model=schemas.DietaryTagRead)
async def retrieve_tag(
    tag_id: int,
    session: AsyncSession = Depends(get_db_session),
):
    tag = await crud.get_dietary_tag(session, tag_id)
    if not tag:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dietary tag not found")
    return tag


@router.put("/{tag_id}", response_model=schemas.DietaryTagRead)
async def update_tag(
    tag_id: int,
    payload: schemas.DietaryTagUpdate,
    session: AsyncSession = Depends(get_db_session),
):
    tag = await crud.get_dietary_tag(session, tag_id)
    if not tag:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dietary tag not found")
    return await crud.update_dietary_tag(session, tag, payload)


@router.delete("/{tag_id}", status_code=status.HTTP_204_NO_CONTENT, response_model=None)
async def delete_tag(
    tag_id: int,
    session: AsyncSession = Depends(get_db_session),
) -> Response:
    tag = await crud.get_dietary_tag(session, tag_id)
    if not tag:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dietary tag not found")
    await crud.delete_dietary_tag(session, tag)
    return Response(status_code=status.HTTP_204_NO_CONTENT)

