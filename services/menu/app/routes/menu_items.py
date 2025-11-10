"""Menu item endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.exc import NoResultFound
from sqlalchemy.ext.asyncio import AsyncSession

from .. import crud, schemas
from ..dependencies import get_db_session

router = APIRouter(prefix="/menu-items", tags=["menu-items"])


@router.get("/", response_model=list[schemas.MenuItemRead])
async def list_menu_items(session: AsyncSession = Depends(get_db_session)):
    return await crud.list_menu_items(session)


@router.post(
    "/",
    response_model=schemas.MenuItemRead,
    status_code=status.HTTP_201_CREATED,
)
async def create_menu_item(
    payload: schemas.MenuItemCreate,
    session: AsyncSession = Depends(get_db_session),
):
    try:
        return await crud.create_menu_item(session, payload)
    except NoResultFound as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.get("/{item_id}", response_model=schemas.MenuItemRead)
async def retrieve_menu_item(
    item_id: int,
    session: AsyncSession = Depends(get_db_session),
):
    item = await crud.get_menu_item(session, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
    return item


@router.put("/{item_id}", response_model=schemas.MenuItemRead)
async def update_menu_item(
    item_id: int,
    payload: schemas.MenuItemUpdate,
    session: AsyncSession = Depends(get_db_session),
):
    item = await crud.get_menu_item(session, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
    try:
        return await crud.update_menu_item(session, item, payload)
    except NoResultFound as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT, response_model=None)
async def delete_menu_item(
    item_id: int,
    session: AsyncSession = Depends(get_db_session),
) -> Response:
    item = await crud.get_menu_item(session, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
    await crud.delete_menu_item(session, item)
    return Response(status_code=status.HTTP_204_NO_CONTENT)

